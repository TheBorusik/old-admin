import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AdminAreaService, Auth, HistoryData, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {MatPaginator} from '@angular/material/paginator';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {map, startWith} from 'rxjs/operators';
import {Observable} from 'rxjs';
import {WfmService} from '../../../../_services/wfm/wfm.service';


@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class HistoryComponent implements AfterViewInit {
  objectKeys = Object.keys;
  EntryTypes: [] = [];
  Actions: [] = [];
  Merchants: Merchant[] = [];
  Auths: any[] = [];
  filtrateAuths: Observable<Auth[]>;

  HistoryDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate())), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });
  HistoryFilter: FormGroup = this.formBuilder.group({
    EntryType: [null],
    Action: [null],
    AuthId: [null],
    MercId: [null],
    CorrelationId: [null],
    OperationId: [null],
    ProcessId: [null],
    SessionId: [null],
    EntryId: [null],
  });

  displayedColumns: string[] = ['Id', 'EntryType', 'EntryId', 'DateTime', 'Effect', 'Action'];

  HistoryData: HistoryData[] = [];
  dataSource = new MatTableDataSource<HistoryData>(this.HistoryData);
  expandedHistoryData: HistoryData | null;
  expandedOriginalModel: string | null;
  expandedModifiedModel: string | null;

  sort: MatSort;
  paginator: MatPaginator;
  pageIndex: number = 0;
  pageSize: number;

  message: string = 'Please enter the values and click the "Get" button';

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: true
  };

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, public wfm: WfmService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'history';
    this.app.getStorage('HistoryPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  // @ViewChild('sort', {static: false}) set Sort(sort: MatSort) {
  //   this.sort = sort;
  //   if (this.sort) {
  //     this.dataSource.sort = this.sort;
  //   }
  // }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('HistoryPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.pageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/history');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        this.getMerchants();
        this.getAuths();
        this.getHistory(false, this.paginator.pageSize + 1);
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    this.admin.getHistoryReferences()
      .then(result => {
        this.Actions = result.Actions;
        this.EntryTypes = result.EntityTypes;
      })
      .catch(() => {
      });
  }

  getMerchants() {
    this.admin.getMerchants()
      .then(result => {
        this.Merchants = result;
      })
      .catch(() => {
      });
  }

  getAuths(mercId?: number) {
    if (mercId) {
      this.admin.getMerchantAuth(mercId)
        .then(result => {
          result.forEach(item => {
            item['Type'] = 'Website';
          });
          this.Auths = result;
          this.admin.getMerchantOperators(mercId)
            .then(result => {
              result.forEach(item => {
                item['Type'] = 'Operator';
              });
              this.Auths = this.Auths.concat(result);
              this.Auths.sort((a, b) => {
                if (a.AuthId > b.AuthId) {
                  return -1;
                }
                if (a.AuthId < b.AuthId) {
                  return 1;
                }
              });
              this.filtrateAuths = this.HistoryFilter.get('AuthId').valueChanges
                .pipe(
                  startWith(''),
                  map(AuthId => AuthId ? this._auth(AuthId) : this.Auths.slice())
                );
            });
        });
    } else {
      this.admin.getSystemOperators()
        .then(result => {
          result.forEach(item => {
            item['Type'] = 'System Operator';
          });
          this.Auths = result;
          this.Auths.sort((a, b) => {
            if (a.AuthId > b.AuthId) {
              return -1;
            }
            if (a.AuthId < b.AuthId) {
              return 1;
            }
          });
          this.filtrateAuths = this.HistoryFilter.get('AuthId').valueChanges
            .pipe(
              startWith(''),
              map(AuthId => AuthId ? this._auth(AuthId) : this.Auths.slice())
            );
        });
    }
  }

  getHistory(More: boolean, Count: number) {
    this.message = 'Getting Data...';
    const timeZone = -this.HistoryDate.get('start').value.getTimezoneOffset() / 60;
    const Start = new Date(this.HistoryDate.get('start').value.getFullYear(), this.HistoryDate.get('start').value.getMonth(), this.HistoryDate.get('start').value.getDate(), timeZone).toJSON();
    const End = new Date(this.HistoryDate.get('end').value.getFullYear(), this.HistoryDate.get('end').value.getMonth(), this.HistoryDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    let Id = undefined;
    if (More) {
      if (this.HistoryData.length > 0) {
        Id = this.HistoryData[this.HistoryData.length - 1].Id;
      }
    } else {
      this.pageIndex = 0;
    }
    const Filter = {};
    Object.keys(this.HistoryFilter.value).forEach(key => {
      if (this.HistoryFilter.value[key]) {
        Filter[key] = this.HistoryFilter.value[key];
      }
    });
    this.admin.getHistoryData(Start, End, Filter, Count, Id)
      .then(result => {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        result.forEach(item => {
          item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null;
        });
        if (More && result.length <= 0) {
          this.app.say('accent', 'No more entries');
          this.message = null;
        } else {
          if (More) {
            this.HistoryData = this.HistoryData.concat(result);
          } else {
            this.HistoryData = result;
          }
          this.dataSource = new MatTableDataSource<HistoryData>(this.HistoryData);
          // setTimeout(() => {
          //   this.sort.direction = 'desc';
          //   this.sort.active = 'Id';
          //   this.dataSource.sort = this.sort;
          // });
        }
      })
      .catch(error => {
        this.message = error;
      });
  }

  expandTransaction(history: HistoryData | null) {
    this.expandedHistoryData = history;
    if (history) {
      this.expandedOriginalModel = JSON.stringify(history.Data.Diff, null, 2);
      this.expandedModifiedModel = JSON.stringify(history.Data.Data, null, 2);
    }
  }

  getProcessDetail(processId: number) {
    this.app.getStorage('DontAskAgain(history>process)').then(result => {
      if (result === 'true') {
        this.wfm.GetProcessDetail('Completed', processId).then(result => {
          if (!this.wfm.ProcessViewName) {
            this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
            this.wfm.ProcessView = result;
            this.wfm.ProcessType = 'Completed';
            this.app.navigate('/home/wfm/viewer', processId);
          }
        });
      } else {
        const dialog = this.app.dialogue('Templates', 'help_outline',
          `Do you want to leave this page?`,
          null,
          null, {
            width: '40%',
            Theme: 'warn',
            AskAgain: true,
            Submit: 'Yes! View Process'
          });
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            this.app.setStorage('DontAskAgain(history>process)', dialog.componentInstance.DontAskAgain);
            this.wfm.GetProcessDetail('Completed', processId).then(result => {
              if (!this.wfm.ProcessViewName) {
                this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
                this.wfm.ProcessView = result;
                this.wfm.ProcessType = 'Completed';
                this.app.navigate('/home/wfm/viewer', processId);
              }
            });
          }
        });
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  private _auth(AuthId: number): Auth[] {
    const filterValue = AuthId;
    return this.Auths.filter(event => event.AuthId.toString().includes(filterValue.toString()));
  }

}
