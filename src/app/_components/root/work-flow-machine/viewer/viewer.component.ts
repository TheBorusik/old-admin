import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {FilterInfo, ProcessFilter, ViewProcess, WfmService} from '../../../../_services/wfm/wfm.service';
import {MatSort} from '@angular/material/sort';
import {FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';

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
    'ProcessId', 'Name',
    'Version', 'Priority',
    'StatusTimeStamp', 'Status'
  ];
  corruptedColumns: string[] = [
    'ProcessId', 'Cause',
    'TimeStamp'
  ];
  completedColumns: string[] = [
    'ProcessId', 'Name',
    'Version', 'RegisterTimestamp', 'EndTimestamp', 'Elapsed', 'ResultCode'
  ];

  @ViewChild('manualSort', {static: false}) manualSort: MatSort;
  @ViewChild('manualPaginator', {static: false}) manualPaginator: MatPaginator;
  @ViewChild('idleSort', {static: false}) idleSort: MatSort;
  @ViewChild('idlePaginator', {static: false}) idlePaginator: MatPaginator;
  @ViewChild('corruptedSort', {static: false}) corruptedSort: MatSort;
  @ViewChild('corruptedPaginator', {static: false}) corruptedPaginator: MatPaginator;
  @ViewChild('completedSort', {static: false}) completedSort: MatSort;

  pageSize: number;
  paginatorPageIndex: number = 0;

  completedPaginator: MatPaginator;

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

  @ViewChild('completedPaginator', {static: false}) set CompletedPaginator(paginator: MatPaginator) {
    this.completedPaginator = paginator;
    if (this.completedPaginator) {
      this.pageSize = this.completedPaginator.pageSize;
      this.app.setStorage('ProcessPageSize', this.completedPaginator.pageSize);
      if (this.completedPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.completedPaginator.pageIndex;
      }
      this.completedDataSource.paginator = this.completedPaginator;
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
          this.getProcesses('Manual', false, 101);
          this.getProcesses('Idle', false, 101);
          this.getProcesses('Corrupted', false, 101);
          this.getProcesses('Completed', false, 101);
          clearInterval(interval);
        }
      }, 100);
    }
  }

  getProcesses(Type: string, More: boolean, Count: number) {
    this.paginatorPageIndex = 0;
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
    }
    this.message = 'Getting Data...';
    this.wfm.GetViewProcesses(Type, StartProcessId, Count, this.wfm.ProcessFilters.length > 0).then(result => {
      if (More && result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        switch (Type) {
          case 'Manual': {
            if (More) {
              this.wfm.MANUAL_PROCESS_DATA = this.wfm.MANUAL_PROCESS_DATA.concat(result);
            } else {
              this.wfm.MANUAL_PROCESS_DATA = result;
              this.manualPaginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }
          case 'Idle': {
            if (More) {
              this.wfm.IDLE_PROCESS_DATA = this.wfm.IDLE_PROCESS_DATA.concat(result);
            } else {
              this.wfm.IDLE_PROCESS_DATA = result;
              this.idlePaginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }
          case 'Corrupted': {
            if (More) {
              this.wfm.CORRUPTED_PROCESS_DATA = this.wfm.CORRUPTED_PROCESS_DATA.concat(result);
            } else {
              this.wfm.CORRUPTED_PROCESS_DATA = result;
              this.corruptedPaginator.firstPage();
            }
            this.updateTable();
            this.message = null;
            break;
          }
          case 'Completed': {
            if (More) {
              this.wfm.COMPLETED_PROCESS_DATA = this.wfm.COMPLETED_PROCESS_DATA.concat(result);
            } else {
              this.wfm.COMPLETED_PROCESS_DATA = result;
              this.completedPaginator.firstPage();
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
  }

  showProcessDetail(type: string, id: number, timeStamp?: string,) {
    this.wfm.GetProcessDetail(type, id, timeStamp).then(result => {
      if (!this.wfm.ProcessViewName) {
        this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
        this.wfm.ProcessView = result;
        this.wfm.ProcessView.TimeStamp = timeStamp;
        this.wfm.ProcessType = type;
        this.app.navigate('/home/wfm/viewer', id);
      }
    });
  }

  restartProcess(index) {
    this.wfm.RestartProcess(this.wfm.ProcessView.ProcessId, index).then(result => {
      if (result === 'Success') {
        switch (this.wfm.viewerSelectTab) {
          case 'Manual' : {
            this.wfm.MANUAL_PROCESS_DATA.forEach((item, i) => {
              if (item.ProcessId === this.wfm.ProcessView.ProcessId) {
                this.wfm.MANUAL_PROCESS_DATA.splice(i, 1);
              }
            });
            this.updateTable();
          }
        }
        this.app.navigate('/home/wfm/viewer/');
        this.wfm.ProcessView = null;
        this.wfm.ProcessViewName = null;
      }
    }).catch(reject => {
      this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
    });
  }

  getFilters() {
    this.wfm.GetCompletedProcessFilters().then(result => {
      this.fields = result;
      this.showFilters = !this.showFilters;
      this.processFilterFormGroup.get('Count').setValue(100);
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
    switch (this.wfm.viewerSelectTab) {
      case 'Manual': {
        this.manualDataSource = new MatTableDataSource<ViewProcess>(this.wfm.MANUAL_PROCESS_DATA);
        setTimeout(() => {
          if (this.manualPaginator) {
            this.manualPaginator.pageIndex = this.paginatorPageIndex;
            this.manualDataSource.paginator = this.manualPaginator;
          }
        });

        this.manualDataSource.sort = this.manualSort;
        break;
      }
      case 'Idle': {
        this.idleDataSource = new MatTableDataSource<ViewProcess>(this.wfm.IDLE_PROCESS_DATA);
        this.idleDataSource.paginator = this.idlePaginator;
        this.idleDataSource.sort = this.idleSort;
        break;
      }
      case 'Corrupted': {
        this.corruptedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.CORRUPTED_PROCESS_DATA);
        this.corruptedDataSource.paginator = this.corruptedPaginator;
        this.corruptedDataSource.sort = this.corruptedSort;
        break;
      }
      case 'Completed': {
        this.completedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.COMPLETED_PROCESS_DATA);
        setTimeout(() => {
          console.log(this.paginatorPageIndex);
          if (this.completedPaginator) {
            this.completedPaginator.pageIndex = this.paginatorPageIndex;
            this.completedDataSource.paginator = this.completedPaginator;
          }
        });
        this.completedDataSource.sort = this.completedSort;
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
      console.log(count);
      this.getProcesses(this.wfm.viewerSelectTab, false, count);
    }
  }

}
