import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ErrorOperation, ObserverService} from '../../../../_services/observer/observer.service';
import {MatSort} from '@angular/material/sort';
import {SelectionModel} from '@angular/cdk/collections';

@Component({
  selector: 'app-errors',
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.scss']
})
export class ErrorsComponent implements OnInit, AfterViewInit {
  wfmDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_WFM_DATA);
  commandDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_COMMAND_DATA);
  eventDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_EVENT_DATA);
  resultDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_RESULT_DATA);
  otherDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_OTHER_DATA);
  selection = new SelectionModel<ErrorOperation>(true, []);

  displayedColumns: string[] = [
    'Select', 'Contour', 'AdapterType',
    'ErrorType', 'RoutingKey', 'TimeStamp',
    'CorrelationId', 'OrderId', 'WfmProcessId',
    'Headers', 'Payload', 'Exception', 'Action'];

  @ViewChild('wfmSort', {static: true}) wfmSort: MatSort;
  @ViewChild('commandSort', {static: true}) commandSort: MatSort;
  @ViewChild('eventSort', {static: true}) eventSort: MatSort;
  @ViewChild('resultSort', {static: true}) resultSort: MatSort;
  @ViewChild('otherSort', {static: true}) otherSort: MatSort;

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
        this.getErrors('WFM', false, 10);
        clearInterval(interval);
      }
    }, 100);
  }

  getErrors(Type: string, More: boolean, Count: number) {
    let lastTimeStamp = null;
    if (More) {
      switch (Type) {
        case 'WFM': {
          if (this.observer.SYSTEM_ERRORS_WFM_DATA.length > 0) {
            lastTimeStamp = this.observer.SYSTEM_ERRORS_WFM_DATA[this.observer.SYSTEM_ERRORS_WFM_DATA.length - 1].TimeStamp;
          }
          break;
        }
        case 'Command': {
          if (this.observer.SYSTEM_ERRORS_COMMAND_DATA.length > 0) {
            lastTimeStamp = this.observer.SYSTEM_ERRORS_COMMAND_DATA[this.observer.SYSTEM_ERRORS_COMMAND_DATA.length - 1].TimeStamp;
          }
          break;
        }
        case 'Event': {
          if (this.observer.SYSTEM_ERRORS_EVENT_DATA.length > 0) {
            lastTimeStamp = this.observer.SYSTEM_ERRORS_EVENT_DATA[this.observer.SYSTEM_ERRORS_EVENT_DATA.length - 1].TimeStamp;
          }
          break;
        }
        case 'Result': {
          if (this.observer.SYSTEM_ERRORS_RESULT_DATA.length > 0) {
            lastTimeStamp = this.observer.SYSTEM_ERRORS_RESULT_DATA[this.observer.SYSTEM_ERRORS_RESULT_DATA.length - 1].TimeStamp;
          }
          break;
        }
        case 'Other': {
          if (this.observer.SYSTEM_ERRORS_OTHER_DATA.length > 0) {
            lastTimeStamp = this.observer.SYSTEM_ERRORS_OTHER_DATA[this.observer.SYSTEM_ERRORS_OTHER_DATA.length - 1].TimeStamp;
          }
          break;
        }
      }
    } else {
      this.selection = new SelectionModel<ErrorOperation>(true, []);
    }
    this.message = 'Getting Data...';
    this.observer.getErrors(Type, lastTimeStamp, Count).then(result => {
      if (result.length <= 0) {
        this.app.say('primary', 'No more entries');
        this.message = null;
      } else {
        switch (Type) {
          case 'WFM': {
            if (More) {
              this.observer.SYSTEM_ERRORS_WFM_DATA = this.observer.SYSTEM_ERRORS_WFM_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_WFM_DATA = result;
            }
            this.observer.SYSTEM_ERRORS_WFM_DATA.sort((a, b) => {
              if (a.TimeStamp > b.TimeStamp) {
                return 1;
              }
              if (a.TimeStamp < b.TimeStamp) {
                return -1;
              }
            });
            this.wfmDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_WFM_DATA);
            this.wfmSort.direction = 'desc';
            this.wfmSort.active = 'TimeStamp';
            this.wfmDataSource.sort = this.wfmSort;
            this.message = null;
            break;
          }
          case 'Command': {
            if (More) {
              this.observer.SYSTEM_ERRORS_COMMAND_DATA = this.observer.SYSTEM_ERRORS_COMMAND_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_COMMAND_DATA = result;
            }
            this.observer.SYSTEM_ERRORS_COMMAND_DATA.sort((a, b) => {
              if (a.TimeStamp > b.TimeStamp) {
                return 1;
              }
              if (a.TimeStamp < b.TimeStamp) {
                return -1;
              }
            });
            this.commandDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_COMMAND_DATA);
            this.commandSort.direction = 'desc';
            this.commandSort.active = 'TimeStamp';
            this.commandDataSource.sort = this.commandSort;
            this.message = null;
            break;
          }
          case 'Event': {
            if (More) {
              this.observer.SYSTEM_ERRORS_EVENT_DATA = this.observer.SYSTEM_ERRORS_EVENT_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_EVENT_DATA = result;
            }
            this.observer.SYSTEM_ERRORS_EVENT_DATA.sort((a, b) => {
              if (a.TimeStamp > b.TimeStamp) {
                return 1;
              }
              if (a.TimeStamp < b.TimeStamp) {
                return -1;
              }
            });
            this.eventDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_EVENT_DATA);
            this.eventSort.direction = 'desc';
            this.eventSort.active = 'TimeStamp';
            this.eventDataSource.sort = this.eventSort;
            this.message = null;
            break;
          }
          case 'Result': {
            if (More) {
              this.observer.SYSTEM_ERRORS_RESULT_DATA = this.observer.SYSTEM_ERRORS_RESULT_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_RESULT_DATA = result;
            }
            this.observer.SYSTEM_ERRORS_RESULT_DATA.sort((a, b) => {
              if (a.TimeStamp > b.TimeStamp) {
                return 1;
              }
              if (a.TimeStamp < b.TimeStamp) {
                return -1;
              }
            });
            this.resultDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_RESULT_DATA);
            this.resultSort.direction = 'desc';
            this.resultSort.active = 'TimeStamp';
            this.resultDataSource.sort = this.resultSort;
            this.message = null;
            break;
          }
          case 'Other': {
            if (More) {
              this.observer.SYSTEM_ERRORS_OTHER_DATA = this.observer.SYSTEM_ERRORS_OTHER_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_OTHER_DATA = result;
            }
            this.observer.SYSTEM_ERRORS_OTHER_DATA.sort((a, b) => {
              if (a.TimeStamp > b.TimeStamp) {
                return 1;
              }
              if (a.TimeStamp < b.TimeStamp) {
                return -1;
              }
            });
            this.otherDataSource = new MatTableDataSource<ErrorOperation>(this.observer.SYSTEM_ERRORS_OTHER_DATA);
            this.otherSort.direction = 'desc';
            this.otherSort.active = 'TimeStamp';
            this.otherDataSource.sort = this.otherSort;
            this.message = null;
            break;
          }
        }
      }
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  showContext(context: object, title?: string, subtitle?: string) {
    this.app.dialogue('CodeMirror', 'code',
      title, subtitle, null, {
        CodeMirror: context,
        width: '70%',
        height: '70%',
        disableClose: false
      });
  }

  resend(element: ErrorOperation, source: MatTableDataSource<ErrorOperation>, dataElements: ErrorOperation[]) {
    element['Resend'] = true;
    this.observer.resendOperation(element.CorrelationId).then(result => {
      if (result === 'Success') {
        dataElements.forEach((item, i) => {
          if (item.CorrelationId === element.CorrelationId) {
            dataElements.splice(i, 1);
          }
        });
        source.data = dataElements;
      }
    }).catch(reject => {
      element['Resend'] = false;
      this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
    });
  }

  resendWithNewData(element: ErrorOperation, source: MatTableDataSource<ErrorOperation>, dataElements: ErrorOperation[], Result?: string) {
    element['ResendNew'] = true;
    const title = 'Resend ' + element.AdapterType + '(' + element.AdapterName + ') ' + element.RoutingKey;
    const dialog = this.app.dialogue('EditCodeMirror', 'launch',
      title, 'Payload', null, {
        CodeMirror: Result ? Result : JSON.stringify(JSON.parse(element.Payload).Payload.Payload, null, 4),
        width: '70%',
        height: '70%',
        Submit: 'Resend Data'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Payload = dialog.componentInstance.codeEditor.codeMirror.getValue();
        this.app.prettyJson(Payload).then(() => {
          this.observer.resendOperationWithNewData(element.CorrelationId, JSON.parse(Payload)).then(result => {
            if (result === 'Success') {
              dataElements.forEach((item, i) => {
                if (item.CorrelationId === element.CorrelationId) {
                  dataElements.splice(i, 1);
                }
              });
              source.data = dataElements;
            }
          }).catch(reject => {
            element['ResendNew'] = false;
            this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
          });
        }).catch(reject => {
          this.resendWithNewData(element, source, dataElements, Payload);
          this.app.say('warn', reject.name + ': ' + reject.message, 30, null, null, 'OK');
        });
      } else {
        element['ResendNew'] = false;
      }
    });
  }

  sendResult(element: ErrorOperation, source: MatTableDataSource<ErrorOperation>, dataElements: ErrorOperation[], Result?: string) {
    element['SendResult'] = true;
    const title = 'Send result ' + element.AdapterType + '(' + element.AdapterName + ') ' + element.RoutingKey;
    const dialog = this.app.dialogue('EditCodeMirror', 'gavel',
      title, 'CommandResult', null, {
        CodeMirror: Result ? Result : JSON.stringify({Result: {}, Error: {}, ResultCode: ''}, null, 4),
        width: '70%',
        height: '70%',
        Submit: 'Send Result'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const CommandResult = dialog.componentInstance.codeEditor.codeMirror.getValue();
        this.app.prettyJson(CommandResult).then(() => {
          this.observer.sendCommandResult(element.CorrelationId, JSON.parse(CommandResult)).then(result => {
            if (result === 'Success') {
              dataElements.forEach((item, i) => {
                if (item.CorrelationId === element.CorrelationId) {
                  dataElements.splice(i, 1);
                }
              });
              source.data = dataElements;
            }
          }).catch(reject => {
            element['SendResult'] = false;
            this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
            //  "ResultCode": "Error",    "Result": null,    "Error": {        "Code": "OperationExpire",        "Message": ""    }
          });
        }).catch(reject => {
          this.sendResult(element, source, dataElements, CommandResult);
          this.app.say('warn', reject.name + ': ' + reject.message, 30, null, null, 'OK');
        });
      } else {
        element['SendResult'] = false;
      }
    });
  }

  removeSelected(source: MatTableDataSource<ErrorOperation>, dataElements: ErrorOperation[]) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete ' + this.selection.selected.length + ' error records?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Ids = new Array<string>();
        this.selection.selected.forEach(item => {
          Ids.push(item.CorrelationId);
        });
        this.observer.deleteNotHandled(Ids).then(result => {
          if (result === 'Success') {
            Ids.forEach(id => {
              dataElements.forEach((item, i) => {
                if (item.CorrelationId === id) {
                  dataElements.splice(i, 1);
                }
              });
            });
            source.data = dataElements;
            this.selection.clear();
          }
        }).catch(reject => {
          this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
        });
      }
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
      case 'wfm': {
        this.wfmDataSource.filter = filterValue.trim().toLowerCase();
        if (this.wfmDataSource.paginator) {
          this.wfmDataSource.paginator.firstPage();
        }
        break;
      }
      case 'other': {
        this.otherDataSource.filter = filterValue.trim().toLowerCase();
        if (this.otherDataSource.paginator) {
          this.otherDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }

  isAllSelected(source: MatTableDataSource<ErrorOperation>) {
    const numSelected = this.selection.selected.length;
    const numRows = source.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle(source: MatTableDataSource<ErrorOperation>) {
    this.isAllSelected(source) ?
      this.selection.clear() :
      source.filteredData.forEach(row => this.selection.select(row));
  }

  checkboxLabel(source: MatTableDataSource<ErrorOperation>, row?: ErrorOperation): string {
    if (!row) {
      return `${this.isAllSelected(source) ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.AdapterType + 1}`;
  }
}
