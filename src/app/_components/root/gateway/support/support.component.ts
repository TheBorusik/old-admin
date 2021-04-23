import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Ticket, TicketMessage} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss']
})
//
export class SupportComponent implements OnInit {
  message: string;
  Tab: string;
  Tickets: Ticket[] = [];
  ELEMENT_DATA: Ticket[] = [];
  displayedColumns: string[] = ['Badge', 'Number', 'Website', 'MercId', 'Reason', 'CreatedAt', 'Status', 'LastUpdate'];
  dataSource = new MatTableDataSource<Ticket>(this.ELEMENT_DATA);
  DetailTicket: Ticket | null;
  sort: MatSort;
  ticketPaginator: MatPaginator;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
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
        this.ELEMENT_DATA = new Array<Ticket>();
        this.dataSource = new MatTableDataSource<Ticket>(this.ELEMENT_DATA);
        this.getTickets();
        clearInterval(interval);
      }
    }, 100);
  }

  // getData() {
  //
  //   this.getTickets();
  // }

  getMore() {
    // const lastCurrentActiveOrder = this.CurrentActiveOrders[this.CurrentActiveOrders.length - 1];
    // const lastCompleteOrder = this.CompleteOrders[this.CompleteOrders.length - 1];
    // if (lastCurrentActiveOrder && lastCurrentActiveOrder.ToolzoId && lastCompleteOrder && lastCompleteOrder.ToolzoId) {
    //   this.getTickets(lastCurrentActiveOrder.ToolzoId, lastCompleteOrder.ToolzoId);
    // } else if (lastCompleteOrder && lastCompleteOrder.ToolzoId) {
    //   this.getTickets(null, lastCompleteOrder.ToolzoId);
    // }
  }

  getTickets() {
    this.adminArea.getAllTickets().then(result => {
      result.forEach(item => {
        if (item.HasMessages) {
          item.MessageCount = 0;
          this.adminArea.getTicketMessages(item.Id).then(messages => {
            messages.forEach(message => {
              if (!message.SupportReaded) {
                item.MessageCount += 1;
              }
            });
          });
        }
      });
      this.Tickets = result;
      this.ELEMENT_DATA = this.Tickets;
      this.dataSource = new MatTableDataSource<Ticket>(this.ELEMENT_DATA);
      setTimeout(() => {
        this.applyFilter(this.Tab);
      });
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
        Ticket.MessageCount = null;
      });
      Ticket.TicketMessages = Messages;
      this.DetailTicket = Ticket;
      this.app.navigate('/home/gateway/support/ticket/' + Ticket.Id);
    });
  }

  createMessage(Ticket: Ticket, Message: string, input?) {
    if (Message.length > 0) {
      this.adminArea.createTicketMessage(Ticket.Id, Ticket.AuthId, Message).then(result => {
        const currentDate = new Date(new Date(result.Created).getFullYear(), new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
        const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
        result = this.getMessageTime(result, localDate);
        const lastMessage = Ticket.TicketMessages ? Ticket.TicketMessages[Ticket.TicketMessages.length - 1] : null;
        const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(), new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
        if (currentDate !== date) {
          const dateTime = {
            Text: currentDate.slice(0, currentDate.length - 13),
            From: 'DateTime'
          } as TicketMessage;
          Ticket.TicketMessages.push(dateTime);
        }
        Ticket.TicketMessages.push(result);
        Ticket.Updated = new Date(result.Created).toLocaleString();
        this.adminArea.readAllTicketMessages(Ticket.Id).then(() => {
          Ticket.MessageCount = null;
          const wrapper = document.getElementById('wrapper');
          wrapper.scrollTop = wrapper.scrollHeight ? wrapper.scrollHeight : 0;
        });
        if (input) {
          input.value = '';
        }
      });
    }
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

  applyFilter(Filter: any) {
    Filter = Filter.replaceAll(' ', '');
    switch (Filter) {
      case 'InProgress' : {
        this.processTicketSort.direction = 'desc';
        this.processTicketSort.active = 'Id';
        this.dataSource.sort = this.processTicketSort;
        this.dataSource.paginator = this.processTicketPaginator;
        break;
      }
      case 'AllRequests' : {
        this.allTicketSort.direction = 'desc';
        this.allTicketSort.active = 'Id';
        this.dataSource.sort = this.allTicketSort;
        this.dataSource.paginator = this.allTicketPaginator;
        break;
      }
      case 'Complete' : {
        this.completeTicketSort.direction = 'desc';
        this.completeTicketSort.active = 'Id';
        this.dataSource.sort = this.completeTicketSort;
        this.dataSource.paginator = this.completeTicketPaginator;
        break;
      }
    }
    if (Filter === 'AllRequests') {
      Filter = '';
    }
    this.dataSource.filter = Filter.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
