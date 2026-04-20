import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {SelectionModel} from '@angular/cdk/collections';
import {
  FilterInfo,
  ProcessFilter,
  ProcessTypes,
  StageNode,
  ViewProcess,
  WfmService
} from '../../../../_services/wfm/wfm.service';

@Component({
  selector: 'app-viewer',
  templateUrl: './viewer.component.html',
  styleUrls: ['./viewer.component.scss']
})
export class ViewerComponent implements OnInit, AfterViewInit {
  manualDataSource = new MatTableDataSource<ViewProcess>(this.wfm.MANUAL_PROCESS_DATA);
  idleDataSource = new MatTableDataSource<ViewProcess>(this.wfm.IDLE_PROCESS_DATA);
  corruptedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.CORRUPTED_PROCESS_DATA);
  completedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.COMPLETED_PROCESS_DATA);
  displayedColumns: string[] = [
    'select', 'ProcessId', 'Name',
    'Version', 'Type', 'Priority',
    'StatusTimeStamp', 'Status'
  ];
  corruptedColumns: string[] = [
    'ProcessId', 'Cause',
    'TimeStamp'
  ];
  completedColumns: string[] = [
    'select', 'ProcessId', 'Name',
    'Version', 'Type',
    'RegisterTimestamp', 'EndTimestamp',
    'Elapsed', 'ResultCode'
  ];
  selection = new SelectionModel<ViewProcess>(true, []);
  SelectedProcesses: {
    NewStatus: string;
    ProcessId: number;
    CurrentStatus: string;
  }[] = [];

  @ViewChild('manualSort', {static: false}) set ManualSort(sort: MatSort) {
    if (sort) {
      this.manualDataSource.sort = sort;
      this.app.dataSort(this.manualDataSource);
    }
  }

  @ViewChild('idleSort', {static: false}) set IdleSort(sort: MatSort) {
    if (sort) {
      this.idleDataSource.sort = sort;
      this.app.dataSort(this.idleDataSource);
    }
  }

  @ViewChild('corruptedSort', {static: false}) set CorruptedSort(sort: MatSort) {
    if (sort) {
      this.corruptedDataSource.sort = sort;
      this.app.dataSort(this.corruptedDataSource);
    }
  }

  @ViewChild('completedSort', {static: false}) set CompletedSort(sort: MatSort) {
    if (sort) {
      this.completedDataSource.sort = sort;
      this.app.dataSort(this.completedDataSource);
    }
  }

  paginator: MatPaginator;
  pageIndex = 0;
  pageSize: number;

  message = null;

  // region Filter
  showFilters: boolean;
  processFilterFormGroup: FormGroup;
  fields: FilterInfo[] = [];
  comparisonsForAll = [
    'Equal', // - для все типов
    'NotEqual', // - для все типов
  ];
  comparisonsForString = [
    'StartsWith', // - String
    'Contains', // - String
    'EndsWith', // - String
    'Regex', // - String
    'RegexCase', // - String
  ];
  comparisonsForLong = [
    'LessThan', // - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
    'LessThanOrEqual', // - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
    'GreaterThan', // - Long, Decimal, DateTime, TimeStamp  (со строкам работает но не имеет смысла)
    'GreaterThanOrEqual', // - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
  ];
  comparisonsForOther = [
    'In', // - все (предлагаю исключить DateTime, TimeStamp)
    'NotIn', // - все (предлагаю исключить DateTime, TimeStamp)
    'Between', // - все (предлагаю исключить TimeStamp, String)
  ];
  selectedTab: number;

  // endregion

  constructor(public app: AppService, public wfm: WfmService, public formBuilder: FormBuilder) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'viewer';
    this.app.getStorage('ProcessPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set setPaginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ProcessPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.pageIndex = this.paginator.pageIndex;
      }
    }
  }

  get ProcessFilter(): FormArray {
    if (this.processFilterFormGroup) {
      return this.processFilterFormGroup.get('ProcessFilter') as FormArray;
    } else {
      return new FormArray([]);
    }
  }

  FormGroup(index): FormGroup {
    return this.ProcessFilter.get([index]) as FormGroup;
  }

  ngOnInit() {
    this.processFilterFormGroup = this.formBuilder.group({
      ProcessFilter: this.formBuilder.array([]),
      Count: [100, Validators.required]
    });
    this.wfm.ProcessFilters.forEach(item => {
      this.addFilterTab(item, item.Values.join());
    });
  }

  ngAfterViewInit() {
    if (!this.wfm.ProcessViewName) {
      this.app.navigate('home/wfm/viewer');
    }
    if (this.wfm.ProcessFilters.length > 0) {
      this.message = 'Filter data displayed';
    }
    if (!this.wfm.viewerSelectTab) {
      const interval = setInterval(() => {
        if (this.app.Authorized) {
          this.wfm.viewerSelectTab = 'Completed';
          this.wfm.viewerTabIndex = 0;
          this.getProcesses('Completed', false, 101);
          this.getProcesses('Manual', false, 101);
          this.getProcesses('Idle', false, 101);
          clearInterval(interval);
        }
      }, 100);
    } else {
      this.updateTable();
    }
  }

  getProcesses(Type: string, More: boolean, Count: number) {
    let StartProcessId = null;
    if (More) {
      switch (Type) {
        case 'Manual': {
          if (this.wfm.MANUAL_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.MANUAL_PROCESS_DATA[this.wfm.MANUAL_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
        case 'Idle': {
          if (this.wfm.IDLE_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.IDLE_PROCESS_DATA[this.wfm.IDLE_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
        case 'Corrupted': {
          if (this.wfm.CORRUPTED_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.CORRUPTED_PROCESS_DATA[this.wfm.CORRUPTED_PROCESS_DATA.length - 1].TimeStamp;
          }
          break;
        }
        case 'Completed': {
          if (this.wfm.COMPLETED_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.COMPLETED_PROCESS_DATA[this.wfm.COMPLETED_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
      }
    } else {
      this.pageIndex = 0;
    }
    this.message = 'Getting Data...';
    this.wfm.GetViewProcesses(Type, StartProcessId, Count, this.wfm.ProcessFilters.length > 0).then(result => {
      if (More && result.Processes.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        switch (Type) {
          case 'Completed': {
            if (More) {
              this.wfm.COMPLETED_PROCESS_DATA = this.wfm.COMPLETED_PROCESS_DATA.concat(result.Processes);
            } else {
              this.wfm.COMPLETED_PROCESS_DATA = result.Processes;
              this.paginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }
          case 'Manual': {
            if (More) {
              this.wfm.MANUAL_PROCESS_DATA = this.wfm.MANUAL_PROCESS_DATA.concat(result.Processes);
            } else {
              this.wfm.MANUAL_PROCESS_DATA = result.Processes;
              this.paginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }
          case 'Idle': {
            if (More) {
              this.wfm.IDLE_PROCESS_DATA = this.wfm.IDLE_PROCESS_DATA.concat(result.Processes);
            } else {
              this.wfm.IDLE_PROCESS_DATA = result.Processes;
              this.paginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }

        }
      }
      if (this.wfm.ProcessFilters.length > 0) {
        this.message = 'Filter data displayed';
      }
    }).catch(() => {
      this.message = null;
    });
    this.selection.clear();
    this.SelectedProcesses = [];
  }

  showProcessDetail(type: string, id: number, timeStamp?: string) {
    this.pageIndex = this.paginator.pageIndex;
    this.wfm.GetProcessDetail(type, id, timeStamp).then(result => {
      if (!this.wfm.ProcessViewName) {
        this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
        this.wfm.ProcessView = result;
        this.wfm.ProcessView.TimeStamp = timeStamp;
        this.wfm.ProcessType = type;
        this.wfm.GetChildsProcessDetail(type, result.ProcessId).then(result => {
          if (result.length > 0) {
            let previous = {
              Data: {
                Type: 'Obsolete',
                Name: 'Previous',
                Index: result.length,
              },
              Children: result.map((p, i) => ({
                Data: {
                  Type: 'Obsolete',
                  Index: i + 1,
                  Name: p.ProcessId.toString(),
                },
                Children: p.Stages
              }))
            }

            this.wfm.ProcessChildViews = [previous] as StageNode[]
          }
          this.app.navigate('/home/wfm/viewer', id);
        });
      }
    });
  }

  restartProcess(stage) {

    let stageIndex = undefined;

    switch (stage['Type']) {
      case 'CRUD':
      case 'Command':
      case 'SubStart': {
        let resultIndex = stage['ResultIndex'];
        let commandIndex = stage['StageIndex'];

        if (resultIndex && resultIndex >= this.wfm.ProcessView.LastStageIndex) {
          stageIndex = resultIndex;
        } else {
          stageIndex = commandIndex;
        }

        break;
      }
      case 'Final':
      case 'Event':
      case 'Transform': {
        stageIndex = stage['StageIndex'];
      }
    }


    this.wfm.RestartProcess(this.wfm.ProcessView.ProcessId, stageIndex).then(result => {
      if (result === 'Success') {
        switch (this.wfm.viewerSelectTab) {
          case 'Manual' : {
            this.getProcesses('Manual', false, 101);
            this.app.navigate('/home/wfm/viewer/');
            this.wfm.ProcessView = null;
            this.wfm.ProcessViewName = null;
          }
        }
      }
    }).catch(() => {
    });
  }

  restartProcessWithNewData(stageIndex, subject) {
    this.wfm.getStageInfo(stageIndex, this.wfm.ProcessView.ProcessId, subject).then(data => {

      const dialog = this.app.dialogue('EditCodeMirror', 'launch',
        'BAG', 'Payload', null, {
          CodeMirror: JSON.stringify(data, null, 2),
          width: '70%',
          height: '70%',
          Submit: 'Resend Data'
        });

      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const Data = JSON.parse(dialog.componentInstance.additional['CodeMirror']);
          this.wfm.RestartProcessWithNewData(this.wfm.ProcessView.ProcessId, stageIndex, Data).then(result => {
            if (result === 'Success') {
              switch (this.wfm.viewerSelectTab) {
                case 'Manual' : {
                  this.getProcesses('Manual', false, 101);
                  this.app.navigate('/home/wfm/viewer/');
                  this.wfm.ProcessView = null;
                  this.wfm.ProcessViewName = null;
                }
              }
            }
          }).catch(() => {
          });
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });

  }

  getFilters() {
    this.wfm.GetCompletedProcessFilters().then(result => {
      this.fields = result;
      this.showFilters = !this.showFilters;
      // this.processFilterFormGroup.get('Count').setValue(100);
    });
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'Manual': {
        this.manualDataSource.filter = filterValue.trim().toLowerCase();
        if (this.manualDataSource.paginator) {
          this.manualDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Idle': {
        this.idleDataSource.filter = filterValue.trim().toLowerCase();
        if (this.idleDataSource.paginator) {
          this.idleDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Corrupted': {
        this.corruptedDataSource.filter = filterValue.trim().toLowerCase();
        if (this.corruptedDataSource.paginator) {
          this.corruptedDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Completed': {
        this.completedDataSource.filter = filterValue.trim().toLowerCase();
        if (this.completedDataSource.paginator) {
          this.completedDataSource.paginator.firstPage();
        }
        break;
      }
    }
  }

  addFilterTab(Field: any, Values?: string) {
    this.ProcessFilter.push(
      this.formBuilder.group({
        FilterName: [Field.FilterName, Validators.required],
        FieldType: [Field.FieldType, Validators.required],
        ComparisonOperator: [Field.FieldType === 'String' ? 'Regex' : 'Equal', Validators.required],
        Values: [Values, Validators.required]
      })
    );
    this.selectedTab = this.ProcessFilter.length;
  }

  removeTab(index: number) {
    this.ProcessFilter.removeAt(index);
    this.wfm.ProcessFilters.splice(index, 1);
    if (this.ProcessFilter.length <= 0) {
      this.clear(true);
    } else {
      this.submit();
    }
  }

  clear(dontClose?: boolean) {
    this.ProcessFilter.clear();
    this.processFilterFormGroup.get('Count').setValue(100);
    this.wfm.ProcessFilters = new Array<ProcessFilter>();
    this.getProcesses(this.wfm.viewerSelectTab, false, 101);
    if (!dontClose) {
      this.showFilters = false;
      this.selectedTab = 0;
    }
  }

  updateTable() {
    this.paginator.pageIndex = this.pageIndex;
    switch (this.wfm.viewerSelectTab) {
      case 'Completed': {
        this.wfm.COMPLETED_PROCESS_DATA.forEach(process => {
          process.Type = process.Type ? process.Type : ProcessTypes.other;
        });
        this.completedDataSource.data = this.wfm.COMPLETED_PROCESS_DATA;
        this.paginator.pageIndex = this.pageIndex;
        this.completedDataSource.paginator = this.paginator;
        break;
      }
      case 'Manual': {
        this.wfm.MANUAL_PROCESS_DATA.forEach(process => {
          process.Type = process.Type ? process.Type : ProcessTypes.other;
        });
        this.manualDataSource.data = this.wfm.MANUAL_PROCESS_DATA;
        this.paginator.pageIndex = this.pageIndex;
        this.manualDataSource.paginator = this.paginator;
        break;
      }
      case 'Idle': {
        this.wfm.IDLE_PROCESS_DATA.forEach(process => {
          process.Type = process.Type ? process.Type : ProcessTypes.other;
        });
        this.idleDataSource.data = this.wfm.IDLE_PROCESS_DATA;
        this.paginator.pageIndex = this.pageIndex;
        this.idleDataSource.paginator = this.paginator;
        break;
      }
      case 'Corrupted': {
        this.corruptedDataSource.data = this.wfm.CORRUPTED_PROCESS_DATA;
        this.paginator.pageIndex = this.pageIndex;
        this.corruptedDataSource.paginator = this.paginator;
        break;
      }
    }
  }

  submit() {
    if (this.ProcessFilter.invalid) {
      this.ProcessFilter.controls.forEach((form, index) => {
        if (form.invalid) {
          this.selectedTab = index + 1;
        }
      });
    } else {
      this.wfm.ProcessFilters = this.ProcessFilter.value;
      this.wfm.ProcessFilters.forEach(item => {
        if (typeof item.Values === 'string') {
          const value = item.Values as string;
          item.Values = value.split(',');
        }
      });
      let count = this.processFilterFormGroup.get('Count').value + 1;
      this.getProcesses(this.wfm.viewerSelectTab, false, count);
    }
  }

  MoveToManual() {
    this.wfm.ChangeProcessesStatus(this.SelectedProcesses).then(() => {
      this.getProcesses('Completed', false, 101);
      this.getProcesses('Manual', false, 101);
      this.getProcesses('Idle', false, 101);
    });
  }

  MoveToComplete() {
    const processIds = [];
    this.SelectedProcesses.forEach(item => {
      processIds.push(item.ProcessId);
    });
    this.wfm.ProcessesMoveToCompleted(processIds).then(() => {
      this.getProcesses('Completed', false, 101);
      this.getProcesses('Manual', false, 101);
      this.getProcesses('Idle', false, 101);
    });
  }

  MoveFromComplete() {
    const processIds = [];
    this.SelectedProcesses.forEach(item => {
      processIds.push(item.ProcessId);
    });
    this.wfm.ProcessesMoveFromCompleted(processIds).then(() => {
      this.getProcesses('Completed', false, 101);
      this.getProcesses('Manual', false, 101);
      this.getProcesses('Idle', false, 101);
    });
  }

  isAllSelected = (dataSource) => {
    const numSelected = this.selection.selected.length;
    const numRows = dataSource.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle = (dataSource) => {
    if (this.isAllSelected(dataSource)) {
      this.selection.clear();
      return;
    }
    this.selection.select(...dataSource.filteredData);
  }

  selectProcess = () => {
    this.SelectedProcesses = [];
    this.selection.selected.forEach(item => {
      this.SelectedProcesses.push({
        NewStatus: 'ManualControl',
        ProcessId: item.ProcessId,
        CurrentStatus: item.Status
      });
    });
  }

}
