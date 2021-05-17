import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Ticket, TicketMessage} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {SubscriptionLike} from 'rxjs';
import {EventTypes, WebSocketService} from '../../../../_services/web-socket/web-socket.service';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss']
})

export class SupportComponent implements OnInit {
  message: string;
  eventSub: SubscriptionLike;
  Tab: string;
  Tickets: Ticket[] = [];
  displayedColumns: string[] = ['UnreadedCount', 'Id', 'Website', 'MercId', 'Reason', 'Created', 'Status', 'Updated'];
  dataSource = new MatTableDataSource<Ticket>(this.Tickets);
  DetailTicket: Ticket | null;

  files: any;

  pageIndex: number = 0;

  constructor(public app: AppService, public adminArea: AdminAreaService, private ws: WebSocketService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'support';
  }

  @ViewChild('processTicketSort', {static: false}) processTicketSort: MatSort;
  @ViewChild('completeTicketSort', {static: false}) completeTicketSort: MatSort;
  @ViewChild('allTicketSort', {static: false}) allTicketSort: MatSort;

  @ViewChild('processTicketPaginator', {static: false}) processTicketPaginator: MatPaginator;
  @ViewChild('completeTicketPaginator', {static: false}) completeTicketPaginator: MatPaginator;
  @ViewChild('allTicketPaginator', {static: false}) allTicketPaginator: MatPaginator;

  ngOnInit(): void {
    this.Tab = 'In Progress';
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/support');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.dataSource = new MatTableDataSource<Ticket>(this.Tickets);
        this.getTickets();
        this.eventsListener();
        clearInterval(interval);
      }
    }, 100);
  }

  eventsListener() {
    this.eventSub = this.ws.events.subscribe(event => {
      const {Payload: {Type}} = event;
      switch (Type) {
        case EventTypes.NewTicketQuestionEvent : {
          const NewTicketMessage = event.Payload.Payload.TicketMessage as TicketMessage;
          if (this.DetailTicket && this.DetailTicket.Id === NewTicketMessage.TicketId) {
            NewTicketMessage.SupportReaded = true;
            this.DetailTicket.TicketMessages.push(NewTicketMessage);
            this.adminArea.readAllTicketMessages(this.DetailTicket.Id).then(() => {
              this.DetailTicket.UnreadedCount = null;
            });
            setTimeout(() => {
              const wrapper = document.getElementById('wrapper');
              wrapper.scrollTop = wrapper.scrollHeight;
            }, 1000);
          } else {
            this.Tickets.forEach(ticket => {
              if (ticket.Id === NewTicketMessage.TicketId) {
                ticket.UnreadedCount += 1;
                this.viewUpdate();
              }
            });
          }
          break;
        }
        default : {
          break;
        }
      }
    });
  };

  getTickets() {
    this.adminArea.getAllTickets().then(result => {
      result.sort((a, b) => {
        if (a.Id > b.Id) {
          return -1;
        } else {
          return 1;
        }
      });
      this.Tickets = result;
      this.viewUpdate();
    });
  }

  viewUpdate() {
    this.dataSource = new MatTableDataSource<Ticket>(this.Tickets);
    setTimeout(() => {
      this.applyFilter(this.Tab);
    });
  }

  getDetail(Ticket: Ticket) {
    this.adminArea.getTicketMessages(Ticket.Id).then(result => {
      const Messages = new Array<TicketMessage>();
      let currentDate = null;
      result.forEach(item => {
        const localDate = new Date(new Date(item.Created).getTime() - (new Date(item.Created).getTimezoneOffset() * 60 * 1000));
        const date = new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate()).toDateString();
        item = this.getMessageTime(item, localDate);
        if (currentDate !== date) {
          currentDate = date;
          const dateTime = {
            Text: currentDate,
            From: 'DateTime'
          } as TicketMessage;
          Messages.push(dateTime);
        }
        Messages.push(item);
      });
      this.adminArea.readAllTicketMessages(Ticket.Id).then(() => {
        Ticket.UnreadedCount = null;
      });
      Ticket.TicketMessages = Messages;
      this.DetailTicket = Ticket;
      this.app.navigate('/home/gateway/support/ticket/' + Ticket.Id);
    });
  }

  createMessage(Ticket: Ticket, Message: string, input?) {
    if (Message.length > 0) {
      this.adminArea.createTicketMessage(Ticket.Id, Ticket.AuthId, Message).then(result => {
        const currentDate = new Date(new Date(result.Created).getFullYear(),
          new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
        const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
        result = this.getMessageTime(result, localDate);
        const lastMessage = Ticket.TicketMessages ? Ticket.TicketMessages[Ticket.TicketMessages.length - 1] : null;
        const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
          new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
        if (currentDate !== date) {
          const dateTime = {
            Text: currentDate.slice(0, currentDate.length - 13),
            From: 'DateTime'
          } as TicketMessage;
          Ticket.TicketMessages.push(dateTime);
        }
        result.SupportReaded = true;
        Ticket.TicketMessages.push(result);
        Ticket.Updated = new Date(result.Created).toLocaleString();
        this.adminArea.readAllTicketMessages(Ticket.Id).then(() => {
          Ticket.UnreadedCount = null;
          setTimeout(() => {
            const wrapper = document.getElementById('wrapper');
            wrapper.scrollTop = wrapper.scrollHeight ? wrapper.scrollHeight : 0;
          }, 1000);
        });
        if (input) {
          input.value = '';
        }
      });
    }
  }

  unreadMessage(Message: TicketMessage) {
    this.adminArea.readTicketMessages(Message.Id).then(result => {
      Message.SupportReaded = result.SupportReaded;
    });
  }

  deleteMessage(Ticket: Ticket, MessageId: number) {
    this.adminArea.deleteTicketMessage(MessageId).then(() => {
      Ticket.TicketMessages.forEach((message, i) => {
        if (message.Id === MessageId) {
          Ticket.TicketMessages.splice(i, 1);
        }
      });
    });
  }

  getMessageTime(item: TicketMessage, localDate) {
    let Hours: string;
    let Minutes: string;
    if (localDate.getHours() < 10) {
      Hours = '0' + localDate.getHours();
    } else {
      Hours = localDate.getHours().toString();
    }
    if (localDate.getMinutes() < 10) {
      Minutes = '0' + localDate.getMinutes();
    } else {
      Minutes = localDate.getMinutes().toString();
    }
    item['Time'] = Hours + ':' + Minutes;
    return item;
  }

  addFile(event) {
    if (event.target.files.length > 0) {
      this.files = event.target.files;
    }
  }

  submitSendFile(Ticket: Ticket, Message: string, input?) {
    this.adminArea.registerUploadFile(this.files[0].name).then(fileId => {
      this.adminArea.sendFile(fileId, this.files).then(() => {
        const file = {
          StoreId: fileId,
          FileName: this.files[0].name,
          FileType: this.files[0].name.slice(this.files[0].name.indexOf('.') + 1),
          Description: null
        };
        this.adminArea.attachTicketFiles(Ticket.Id, Message, [file]).then(result => {
          const currentDate = new Date(new Date(result.Created).getFullYear(),
            new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
          const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
          result = this.getMessageTime(result, localDate);
          const lastMessage = Ticket.TicketMessages ? Ticket.TicketMessages[Ticket.TicketMessages.length - 1] : null;
          const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
            new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
          if (currentDate !== date) {
            const dateTime = {
              Text: currentDate.slice(0, currentDate.length - 13),
              From: 'DateTime'
            } as TicketMessage;
            Ticket.TicketMessages.push(dateTime);
          }
          result.SupportReaded = true;
          Ticket.TicketMessages.push(result);
          Ticket.Updated = new Date(result.Created).toLocaleString();
          this.adminArea.readAllTicketMessages(Ticket.Id).then(() => {
            Ticket.UnreadedCount = null;
            setTimeout(() => {
              const wrapper = document.getElementById('wrapper');
              wrapper.scrollTop = wrapper.scrollHeight ? wrapper.scrollHeight : 0;
            }, 1000);
          });
          if (input) {
            input.value = '';
          }
          this.files = null;
        });
      }).catch(error => {
        this.app.say('warn', 'Error: ' + error.message,
          100, null, null, 'OK');
      });
    });
  }

  applyFilter(Filter: any) {
    Filter = Filter.replaceAll(' ', '');
    if (Filter === 'AllRequests') {
      Filter = '';
    }
    switch (Filter) {
      case 'InProgress' : {
        this.processTicketSort.direction = 'desc';
        this.processTicketSort.active = 'UnreadedCount';
        this.dataSource.sort = this.processTicketSort;
        this.processTicketPaginator.pageIndex = this.pageIndex;
        this.dataSource.paginator = this.processTicketPaginator;
        break;
      }
      case 'Complete' : {
        this.completeTicketSort.direction = 'desc';
        this.completeTicketSort.active = 'UnreadedCount';
        this.dataSource.sort = this.completeTicketSort;
        this.completeTicketPaginator.pageIndex = this.pageIndex;
        this.dataSource.paginator = this.completeTicketPaginator;

        break;
      }
      default : {
        this.allTicketSort.direction = 'desc';
        this.allTicketSort.active = 'UnreadedCount';
        this.dataSource.sort = this.allTicketSort;
        this.allTicketPaginator.pageIndex = this.pageIndex;
        this.dataSource.paginator = this.allTicketPaginator;
        break;
      }
    }
    this.dataSource.filter = Filter.trim().toLowerCase();
    // if (this.dataSource.paginator) {
    //   this.dataSource.paginator.firstPage();
    // }
  }
}
