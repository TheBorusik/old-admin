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
  // notHandledDataSource = new MatTableDataSource<NotHandledEvent>(this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA);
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
    this.message = 'Getting Data...';
    // this.clearNotHandledEvents();
    this.observer.SYSTEM_ERRORS_RESULT_DATA = [];
    this.observer.SYSTEM_ERRORS_EVENT_DATA = [];
    this.observer.SYSTEM_ERRORS_COMMAND_DATA = [];
    this.observer.getAggregateEvents().then((result: AggregateEvents[]) => {
      result.forEach(item => {
        switch (item.ExchangeType) {
          case 'CommandResultExchange': {
            this.observer.SYSTEM_ERRORS_RESULT_DATA.push(item);
            break;
          }
          case 'EventExchange': {
            this.observer.SYSTEM_ERRORS_EVENT_DATA.push(item);
            break;
          }
          case 'CommandExchange': {
            this.observer.SYSTEM_ERRORS_COMMAND_DATA.push(item);
            break;
          }
          default : {
            break;
          }
        }
      });
      this.commandDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_COMMAND_DATA);
      this.eventDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_EVENT_DATA);
      this.resultDataSource = new MatTableDataSource<AggregateEvents>(this.observer.SYSTEM_ERRORS_RESULT_DATA);
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  getNotHandledEvents(event: AggregateEvents) {
    // this.clearNotHandledEvents();
    this.observer.getNotHandledEvents(event.ExchangeType, event.ServiceType, event.ServiceName).then(result => {
      event['NotHandled'] = new MatTableDataSource<NotHandledEvent>(result);
      // this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA = result;
      // this.notHandledDataSource = new MatTableDataSource<NotHandledEvent>(event['NotHandled']);
    });
  }

  // clearNotHandledEvents() {
  //   this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA = [];
  //   this.notHandledDataSource = new MatTableDataSource<NotHandledEvent>(this.observer.SYSTEM_ERRORS_NOT_HANDLED_DATA);
  // }

  showContext(context: object, title?: string, subtitle?: string) {
    this.app.dialogue('CodeMirror', 'code',
      title, subtitle, null, {
        CodeMirror: JSON.stringify(context, null, 4),
        width: '600px',
        disableClose: false
    });
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'command': {
        this.commandDataSource.filter = filterValue.trim().toLowerCase();
        if (this.commandDataSource.paginator) {
          this.commandDataSource.paginator.firstPage();
        }
        break;
      }
      case 'event': {
        this.eventDataSource.filter = filterValue.trim().toLowerCase();
        if (this.eventDataSource.paginator) {
          this.eventDataSource.paginator.firstPage();
        }
        break;
      }
      case 'result': {
        this.resultDataSource.filter = filterValue.trim().toLowerCase();
        if (this.resultDataSource.paginator) {
          this.resultDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }
}
