import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort, Sort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Ticket, TicketMessage} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {SubscriptionLike} from 'rxjs';
import {WebSocketService} from '../../../../_services/web-socket/web-socket.service';
import {EventTypes} from '../../../../_services/web-socket/socket-model';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss']
})

export class SupportComponent implements OnInit, AfterViewInit {
  message: string;
  eventSub: SubscriptionLike;
  Tab: string;
  TabIndex: number;
  Tickets: Ticket[] = [];
  displayedColumns: string[] = ['UnreadedCount', 'Id', 'MercId', 'Reason', 'Created', 'Status', 'Updated'];
  dataSource = new MatTableDataSource<Ticket>(this.Tickets);
  DetailTicket: Ticket | null;

  files: any;

  pageIndex = 0;
  @ViewChild('processTicketSort', {static: false}) processTicketSort: MatSort;
  @ViewChild('completeTicketSort', {static: false}) completeTicketSort: MatSort;
  @ViewChild('allTicketSort', {static: false}) allTicketSort: MatSort;
  @ViewChild('processTicketPaginator', {static: false}) processTicketPaginator: MatPaginator;
  @ViewChild('completeTicketPaginator', {static: false}) completeTicketPaginator: MatPaginator;
  @ViewChild('allTicketPaginator', {static: false}) allTicketPaginator: MatPaginator;

  constructor(public app: AppService, public adminArea: AdminAreaService, private ws: WebSocketService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'support';
    this.Tab = 'In Progress';
    this.TabIndex = 0;
  }

  ngOnInit(): void {
    // this.Tab = 'In Progress';
  }

  ngAfterViewInit(): void {
    this.app.navigate('home/gateway/support');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.dataSource.data = this.Tickets;
        this.app.dataSort(this.dataSource);
        this.getTickets();
        this.eventsListener();
        clearInterval(interval);
      }
    }, 100);
  }

  eventsListener(): void {
    this.eventSub = this.ws.events.subscribe(event => {
      const {Payload: {Type}} = event;
      switch (Type) {
        case EventTypes.NewTicketQuestionEvent : {
          const NewTicketMessage = event.Payload.Payload.TicketMessage as TicketMessage;
          if (this.DetailTicket && this.DetailTicket.Id === NewTicketMessage.TicketId) {
            NewTicketMessage.SupportReaded = true;
            this.DetailTicket.Messages.push(NewTicketMessage);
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
        case EventTypes.NewTicketAnswerEvent : {
          const NewTicketMessage = event.Payload.Payload.TicketMessage as TicketMessage;
          if (this.DetailTicket && this.DetailTicket.Id === NewTicketMessage.TicketId) {
            setTimeout(() => {
              this.getDetail(this.DetailTicket);
            }, 500);
          }
          break;
        }
        case EventTypes.NewTicketEvent : {
          const NewTicket = event.Payload.Payload.Ticket as Ticket;
          NewTicket.UnreadedCount = 0;
          NewTicket.Created = new Date(NewTicket.Created).toLocaleString('RU');
          NewTicket.AdditionalData = NewTicket.AdditionalData ? JSON.stringify(NewTicket.AdditionalData, null, 2) : null;
          this.Tickets.push(NewTicket);
          this.Tickets.sort((a, b) => {
            if (a.Id > b.Id) {
              return -1;
            } else {
              return 1;
            }
          });
          this.viewUpdate();
          this.app.say('accent', 'Received a new appeal from the merchant ' + NewTicket.MercId, 10, 'bottom', 'right');
          break;
        }

        case EventTypes.InProcessTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(item => {
            if (item.Id === ticket.Id) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              Object.assign(item, ticket);
              this.viewUpdate();
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' get to work ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.WaitTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(item => {
            if (item.Id === ticket.Id) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              Object.assign(item, ticket);
              this.viewUpdate();
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set to wait ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.CompletedTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(item => {
            if (item.Id === ticket.Id) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              Object.assign(item, ticket);
              this.viewUpdate();
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set completed ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.CanceledTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(item => {
            if (item.Id === ticket.Id) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              Object.assign(item, ticket);
              this.viewUpdate();
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set canceled ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.DeleteTicketMessageEvent : {
          // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
          break;
        }
        default : {
          break;
        }
      }
    });
  }

  getTickets(): void {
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

  viewUpdate(): void {
    this.dataSource.data = this.Tickets;
    setTimeout(() => {
      this.applyFilter(this.Tab);
    });
  }

  getDetail(ticket: Ticket): void {
    this.adminArea.getTicketRelatedData(ticket.Id).then((website) => {
      ticket.Website = website?.Name;
      this.adminArea.getTicketMessages(ticket.Id).then(result => {
        let TicketFiles = [];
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
          TicketFiles = [...TicketFiles, ...item.Files];
          Messages.push(item);
        });
        ticket.Files = TicketFiles;
        ticket.Messages = Messages;
        this.DetailTicket = ticket;
        console.log(this.DetailTicket)
        this.app.navigate('/home/gateway/support/ticket/' + ticket.Id);
      });
    })
  }

  createMessage(ticket: Ticket, Message: string, input?): void {
    if (Message.length > 0) {
      this.adminArea.createTicketMessage(ticket.Id, ticket.AuthId, Message).then(result => {
        const currentDate = new Date(new Date(result.Created).getFullYear(),
          new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
        const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
        result = this.getMessageTime(result, localDate);
        const lastMessage = ticket.Messages ? ticket.Messages[ticket.Messages.length - 1] : null;
        const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
          new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
        if (currentDate !== date) {
          const dateTime = {
            Text: currentDate.slice(0, currentDate.length - 13),
            From: 'DateTime'
          } as TicketMessage;
          ticket.Messages.push(dateTime);
        }
        result.SupportReaded = true;
        ticket.Messages.push(result);
        ticket.Updated = new Date(result.Created).toLocaleString('RU');
        this.adminArea.readAllTicketMessages(ticket.Id).then(() => {
          ticket.UnreadedCount = null;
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

  readAllMessages(ticket: Ticket) {
    this.adminArea.readAllTicketMessages(ticket.Id).then(() => {
      ticket.UnreadedCount = null;
      setTimeout(() => {
        ticket.Messages.forEach(item => {
          item.SupportReaded = true;
        });
      }, 500);
    });
  }

  unreadMessage(Message: TicketMessage): void {
    this.adminArea.readTicketMessages(Message.Id).then(result => {
      console.log(Message);
      console.log(result);
      Message.SupportReaded = result.SupportReaded;
    });
  }

  deleteMessage(ticket: Ticket, message: TicketMessage): void {
    this.adminArea.deleteTicketMessage(message.Id).then(() => {
      ticket.Messages.forEach((item, i) => {
        if (item.Id === message.Id) {
          ticket.Messages.splice(i, 1);
        }
      });
    });
  }

  getMessageTime(item: TicketMessage, localDate): TicketMessage {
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
    item.Time = Hours + ':' + Minutes;
    return item;
  }

  addFile(event): void {
    if (event.target.files.length > 0) {
      this.files = event.target.files;
    }
  }

  submitSendFile(ticket: Ticket, Message: string, input?): void {
    this.adminArea.registerUploadFile(this.files[0].name).then(fileId => {
      this.adminArea.sendFile(fileId, this.files).then(() => {
        const file = {
          StoreId: fileId,
          FileName: this.files[0].name,
          FileType: this.files[0].name.slice(this.files[0].name.indexOf('.') + 1),
          Description: null
        };
        this.adminArea.ticketsAnswerAttachFiles(ticket.Id, Message, [file]).then(result => {
          const currentDate = new Date(new Date(result.Created).getFullYear(),
            new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
          const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
          result = this.getMessageTime(result, localDate);
          const lastMessage = ticket.Messages ? ticket.Messages[ticket.Messages.length - 1] : null;
          const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
            new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
          if (currentDate !== date) {
            const dateTime = {
              Text: currentDate.slice(0, currentDate.length - 13),
              From: 'DateTime'
            } as TicketMessage;
            ticket.Messages.push(dateTime);
          }
          result.SupportReaded = true;
          ticket.Messages.push(result);
          ticket.Updated = new Date(result.Created).toLocaleString('RU');
          this.adminArea.readAllTicketMessages(ticket.Id).then(() => {
            ticket.UnreadedCount = null;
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

  applyFilter(Filter: any): void {
    Filter = Filter.replaceAll(' ', '');
    if (Filter === 'AllRequests') {
      Filter = '';
    }
    const sortState: Sort = {active: 'UnreadedCount', direction: 'desc'};
    switch (Filter) {
      case 'InProgress' : {
        if (this.processTicketSort) {
          this.processTicketSort.direction = sortState.direction;
          this.processTicketSort.active = sortState.active;
          this.processTicketSort.sortChange.emit(sortState);
          this.dataSource.sort = this.processTicketSort;
          this.processTicketPaginator.pageIndex = this.pageIndex;
          this.dataSource.paginator = this.processTicketPaginator;
        }
        break;
      }
      case 'Complete' : {
        if (this.completeTicketSort) {
          this.completeTicketSort.direction = sortState.direction;
          this.completeTicketSort.active = sortState.active;
          this.completeTicketSort.sortChange.emit(sortState);
          this.dataSource.sort = this.completeTicketSort;
          this.completeTicketPaginator.pageIndex = this.pageIndex;
          this.dataSource.paginator = this.completeTicketPaginator;
        }
        break;
      }
      default : {
        if (this.allTicketSort) {
          this.allTicketSort.direction = sortState.direction;
          this.allTicketSort.active = sortState.active;
          this.allTicketSort.sortChange.emit(sortState);
          this.dataSource.sort = this.allTicketSort;
          this.allTicketPaginator.pageIndex = this.pageIndex;
          this.dataSource.paginator = this.allTicketPaginator;
        }
        break;
      }
    }
    this.dataSource.filter = Filter.trim().toLowerCase();
  }
}
