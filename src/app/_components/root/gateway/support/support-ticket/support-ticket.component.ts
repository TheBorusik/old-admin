import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {RootComponent} from '../../../root.component';
import {AppService} from '../../../../../_services/app/app.service';
import {SupportComponent} from '../support.component';
import {AdminAreaService, TicketMessage} from '../../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-support-ticket',
  templateUrl: './support-ticket.component.html',
  styleUrls: ['./support-ticket.component.scss']
})
export class SupportTicketComponent implements OnInit, AfterViewInit, OnDestroy {
  getMessagesInterval;

  constructor(public root: RootComponent, public app: AppService, public support: SupportComponent,
              public adminArea: AdminAreaService) {
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    setTimeout(() => {
      const wrapper = document.getElementById('wrapper');
      wrapper.scrollTop = wrapper.scrollHeight;
    }, 1000);

    this.getMessagesInterval = setInterval(() => {
      this.getMessages();
    }, 5000);
  }

  getMessages() {
    this.adminArea.getTicketMessages(this.support.DetailTicket.Id).then(result => {
      const Messages = new Array<TicketMessage>();
      let currentDate = null;
      result.forEach(item => {
        const localDate = new Date(new Date(item.Created).getTime() - (new Date(item.Created).getTimezoneOffset() * 60 * 1000));
        const date = new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate()).toDateString();
        item = this.support.getMessageTime(item, localDate);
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
      this.adminArea.readAllTicketMessages(this.support.DetailTicket.Id).then(() => {
        this.support.DetailTicket.MessageCount = null;
      });
      this.support.DetailTicket.TicketMessages = Messages;
    });
  }

  goBack() {
    if (this.app.MenuActiveItem === 'support') {
      this.app.navigate('/home/gateway/support');
      setTimeout(() => {
        this.support.getTickets();
      }, 100);
    }
    this.support.DetailTicket = null;
  }

  ngOnDestroy() {
    this.support.files = null;
    clearInterval(this.getMessagesInterval);
  }
}
