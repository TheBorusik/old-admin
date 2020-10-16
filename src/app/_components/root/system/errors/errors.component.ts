import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {AggregateEvents, NotHandledEvent, ObserverService} from '../../../../_services/observer/observer.service';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-errors',
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.scss']
})
export class ErrorsComponent implements OnInit, AfterViewInit {
  commandDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_COMMAND_DATA);
  eventDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_EVENT_DATA);
  resultDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_RESULT_DATA);
  displayedColumns: string[] = ['CorrelationId', 'TimeStamp', 'RoutingKey', 'Headers', 'Payload', 'Exception'];
  notHandledDataSource = new MatTableDataSource<NotHandledEvent>(this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public observer: ObserverService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'errors';
  }

  ngOnInit(): void {
  }


  ngAfterViewInit() {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAggregateEvents();
        clearInterval(interval);
      }
    }, 100);
  }

  getAggregateEvents() {
    this.message = 'Getting Events...';
    this.observer.getAggregateEvents().then((result: AggregateEvents[]) => {
      this.observer.SYSTEM_ERRORS_EVENT_DATA = result;
      this.eventDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_EVENT_DATA);
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  getNotHandledEvents(event: AggregateEvents) {
    this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA = null;
    this.notHandledDataSource = new MatTableDataSource<NotHandledEvent>(this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA);
    this.observer.getNotHandledEvents(event.ExchangeType, event.ServiceType, event.ServiceName).then(result => {

      this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA = result;
      this.notHandledDataSource = new MatTableDataSource<NotHandledEvent>(this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA);
      console.log(result);
    });
  }

  showContext(context: object, title?: string, subtitle?: string) {
    this.app.dialogue('CodeMirror', 'code',
      title, subtitle, null, {CodeMirror: JSON.stringify(context, null, 4), Width: '600px'});
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.eventDataSource.filter = filterValue.trim().toLowerCase();
    if (this.eventDataSource.paginator) {
      this.eventDataSource.paginator.firstPage();
    }
  }
}
