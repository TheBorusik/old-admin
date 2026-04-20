import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {RootComponent} from '../../../root.component';
import {AppService} from '../../../../../_services/app/app.service';
import {SupportComponent} from '../support.component';
import {AdminAreaService, Ticket, TicketMessage} from '../../../../../_services/admin-area/admin-area.service';
import {MatMenuTrigger} from '@angular/material/menu';

@Component({
  selector: 'app-support-ticket',
  templateUrl: './support-ticket.component.html',
  styleUrls: ['./support-ticket.component.scss']
})
export class SupportTicketComponent implements OnInit, AfterViewInit, OnDestroy {
  getMessagesInterval;

  @ViewChild(MatMenuTrigger, {static: false}) matMenuTrigger: MatMenuTrigger;
  menuTopLeftPosition = {x: '0', y: '0'};
  RightClickListen;

  constructor(public root: RootComponent, public app: AppService, public support: SupportComponent,
              public admin: AdminAreaService) {
    this.RightClickListen = (e) => {
      e.preventDefault();
    };
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    setTimeout(() => {
      const wrapper = document.getElementById('wrapper');
      wrapper.scrollTop = wrapper.scrollHeight;
    }, 500);
  }

  getMessages(ReadAll?: boolean) {
    this.admin.getTicketMessages(this.support.DetailTicket.Id).then(result => {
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
      if (ReadAll) {
        this.admin.readAllTicketMessages(this.support.DetailTicket.Id).then(() => {
          this.support.DetailTicket.UnreadedCount = null;
        });
      }
      this.support.DetailTicket.Messages = Messages;
    });
  }

  onRightClick(event: MouseEvent, Item: TicketMessage) {
    event.preventDefault();
    this.menuTopLeftPosition.x = event.clientX + 'px';
    this.menuTopLeftPosition.y = event.clientY + 'px';
    this.matMenuTrigger.menuData = {item: Item};
    const message = document.getElementById(Item.Id.toString());
    message.classList.add('message-active');
    this.matMenuTrigger.openMenu();
    document.addEventListener('contextmenu', this.RightClickListen);
    const menuSub = this.matMenuTrigger.menuClosed.subscribe(() => {
      message.classList.remove('message-active');
      document.removeEventListener('contextmenu', this.RightClickListen);
      menuSub.unsubscribe();
    });
  }

  setTicketInProcess(ticket: Ticket) {
    this.admin.ticketSetInProcess(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      Object.assign(ticket, result);
    });
  }

  setTicketWait(ticket: Ticket) {
    this.admin.ticketSetWait(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      Object.assign(ticket, result);
    });
  }

  setTicketCompleted(ticket: Ticket) {
    this.admin.ticketSetCompleted(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      Object.assign(ticket, result);
    });
  }

  setTicketCanceled(ticket: Ticket) {
    this.admin.ticketSetCanceled(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      Object.assign(ticket, result);
    });
  }

  goBack() {
    if (this.app.MenuActiveItem === 'support') {
      this.app.navigate('/home/gateway/support');
    }
  }

  ngOnDestroy() {
    this.support.files = null;
    this.support.DetailTicket = null;
    setTimeout(() => {
      this.support.applyFilter(this.support.Tab);
    }, 100);
    clearInterval(this.getMessagesInterval);
  }
}
