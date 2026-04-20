import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService, Directories} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ErrorOperation, ObserverService} from '../../../../_services/observer/observer.service';
import {MatSort, Sort} from '@angular/material/sort';
import {SelectionModel} from '@angular/cdk/collections';
import {MatPaginator} from '@angular/material/paginator';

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
    'CorrelationId', 'TransactionId', 'WfmProcessId',
    'Headers', 'Payload', 'Exception', 'Action'];

  @ViewChild('wfmSort', {static: true}) wfmSort: MatSort;
  @ViewChild('commandSort', {static: true}) commandSort: MatSort;
  @ViewChild('eventSort', {static: true}) eventSort: MatSort;
  @ViewChild('resultSort', {static: true}) resultSort: MatSort;
  @ViewChild('otherSort', {static: true}) otherSort: MatSort;
  message: string;
  paginator: MatPaginator;
  paginatorPageIndex = 0;
  pageSize: number;
  selectIndex: number;
  Type: string;

  constructor(public app: AppService, public observer: ObserverService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'errors';
    this.app.getStorage('ErrorsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ErrorsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      switch (this.Type) {
        case 'WFM': {
          this.wfmDataSource.paginator = this.paginator;
          break;
        }
        case 'Command': {
          this.commandDataSource.paginator = this.paginator;
          break;
        }
        case 'Event': {
          this.eventDataSource.paginator = this.paginator;
          break;
        }
        case 'Result': {
          this.resultDataSource.paginator = this.paginator;
          break;
        }
        case 'Other': {
          this.otherDataSource.paginator = this.paginator;
          break;
        }
      }
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.app.dataSort(this.wfmDataSource, Directories.Errors);
        this.app.dataSort(this.commandDataSource, Directories.Errors);
        this.app.dataSort(this.eventDataSource, Directories.Errors);
        this.app.dataSort(this.resultDataSource, Directories.Errors);
        this.app.dataSort(this.otherDataSource, Directories.Errors);
        this.getErrors({index: 0, tab: {textLabel: 'WFM'}}, false);
        clearInterval(interval);
      }
    }, 100);
  }

  getErrors(event, More: boolean) {
    this.selectIndex = event.index;
    this.Type = event.tab.textLabel;
    let lastTimeStamp = null;
    if (More) {
      switch (this.Type) {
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
    this.observer.getErrors(this.Type, lastTimeStamp, this.pageSize + 1).then(result => {
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        const sortState: Sort = {active: 'TimeStamp', direction: 'desc'};
        switch (this.Type) {
          case 'WFM': {
            if (More) {
              this.observer.SYSTEM_ERRORS_WFM_DATA = this.observer.SYSTEM_ERRORS_WFM_DATA.concat(result);
            } else {
              this.observer.SYSTEM_ERRORS_WFM_DATA = result;
            }
            this.wfmDataSource.data = this.observer.SYSTEM_ERRORS_WFM_DATA;
            this.wfmSort.direction = sortState.direction;
            this.wfmSort.active = sortState.active;
            this.wfmSort.sortChange.emit(sortState);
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
            this.commandDataSource.data = this.observer.SYSTEM_ERRORS_COMMAND_DATA;
            this.commandSort.direction = sortState.direction;
            this.commandSort.active = sortState.active;
            this.commandSort.sortChange.emit(sortState);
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
            this.eventDataSource.data = this.observer.SYSTEM_ERRORS_EVENT_DATA;
            this.eventSort.direction = sortState.direction;
            this.eventSort.active = sortState.active;
            this.eventSort.sortChange.emit(sortState);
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
            this.resultDataSource.data = this.observer.SYSTEM_ERRORS_RESULT_DATA;
            this.resultSort.direction = sortState.direction;
            this.resultSort.active = sortState.active;
            this.resultSort.sortChange.emit(sortState);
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
            this.otherDataSource.data = this.observer.SYSTEM_ERRORS_OTHER_DATA;
            this.otherSort.direction = sortState.direction;
            this.otherSort.active = sortState.active;
            this.otherSort.sortChange.emit(sortState);
            this.otherDataSource.sort = this.otherSort;
            this.message = null;
            break;
          }
        }
      }
    }).catch(() => {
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
    }).catch(() => {
      element['Resend'] = false;
    });
  }

  resendWithNewData(element: ErrorOperation, source: MatTableDataSource<ErrorOperation>, dataElements: ErrorOperation[], Result?: string) {
    element['ResendNew'] = true;
    const title = 'Resend ' + element.AdapterType + '(' + element.AdapterName + ') ' + element.RoutingKey;
    const dialog = this.app.dialogue('EditCodeMirror', 'launch',
      title, 'Payload', null, {
        CodeMirror: Result ? Result : JSON.stringify(JSON.parse(element.Payload).Payload.Payload, null, 2),
        width: '70%',
        height: '70%',
        Submit: 'Resend Data'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Payload = dialog.componentInstance.codeEditor;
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
          }).catch(() => {
            element['ResendNew'] = false;
          });
        }).catch(() => {
          this.resendWithNewData(element, source, dataElements, Payload);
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
        CodeMirror: Result ? Result : JSON.stringify({Result: {}, Error: {}, ResultCode: ''}, null, 2),
        width: '70%',
        height: '70%',
        Submit: 'Send Result'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const CommandResult = dialog.componentInstance.additional['CodeMirror'];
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
          }).catch(() => {
            element['SendResult'] = false;
          });
        }).catch(() => {
          this.sendResult(element, source, dataElements, CommandResult);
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
        }).catch(() => {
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

  onPage(paginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ErrorsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      switch (this.Type) {
        case 'WFM': {
          this.wfmDataSource.paginator = this.paginator;
          break;
        }
        case 'Command': {
          this.commandDataSource.paginator = this.paginator;
          break;
        }
        case 'Event': {
          this.eventDataSource.paginator = this.paginator;
          break;
        }
        case 'Result': {
          this.resultDataSource.paginator = this.paginator;
          break;
        }
        case 'Other': {
          this.otherDataSource.paginator = this.paginator;
          break;
        }
      }
    }
    if (!paginator.hasNextPage()) {
      this.getErrors({index: this.selectIndex, tab: {textLabel: this.Type}}, true);
    }
  }

  exportData(data: Array<ErrorOperation>, name: string): void {
    const exportRows = [];
    data.forEach(item => {
      const row = {...item};
      delete row.Headers;
      delete row.Payload;
      delete row.Exception;
      exportRows.push(row);
    });
    this.app.exportAsExcelFile(exportRows, name);
  }
}
