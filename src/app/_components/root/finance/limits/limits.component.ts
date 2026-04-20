import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Indicator, Limit} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {ReferencesService} from '../../../../_services/references/references.service';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-limits',
  templateUrl: './limits.component.html',
  styleUrls: ['./limits.component.scss']
})
export class LimitsComponent implements OnInit {
  INDICATORS: Indicator[] = [];
  dataSource = new MatTableDataSource<Indicator>(this.INDICATORS);
  limitsColumns = ['Id', 'MercId', 'InitDate', 'Terminal', 'Type', 'Days', 'LimitAmount', 'MinAmount', 'MaxAmount', 'Currency', 'Gate',
    'OperType', 'PaymentSystem', 'CardNumber', 'Action'];
  message: string;
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;

  constructor(public app: AppService, private admin: AdminAreaService, private references: ReferencesService,) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'limits';
    this.app.getStorage('LimitPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('LimitPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/finance/limits');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getLimits();
        clearInterval(interval);
      }
    }, 100);
  }

  getLimits() {
    this.message = 'Getting Limits...';
    this.admin.getAllLimits().then(result => {
      result.forEach(indicator => {
        indicator.Limit.InitDate = new Date(indicator.Limit.InitDate).toLocaleString('RU');
        indicator.Limit.PeriodStart = new Date(indicator.Limit.PeriodStart).toLocaleString('RU');
        indicator.Limit.PeriodEnd = new Date(indicator.Limit.PeriodEnd).toLocaleString('RU');
        indicator.Limit.CurrentAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.CurrentAmount);
        indicator.Limit.LimitAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.LimitAmount);
        indicator.Limit.MaxAmount = indicator.Limit.MaxAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MaxAmount) : null;
        indicator.Limit.MinAmount = indicator.Limit.MinAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MinAmount) : null;
      });
      this.INDICATORS = result;
      this.dataSource = new MatTableDataSource<Indicator>(this.INDICATORS);
      this.dataSource.paginator = this.paginator;
      this.message = null;
    }).catch(error => {
      this.message = error;
    });
  }

  limitChangeActivity(limit: Indicator) {
    const enabled = limit.Enabled;
    this.admin.limitChangeActivity(limit.Id).then(resolve => {
      limit.Enabled = resolve.Enabled;
    }).catch(() => {
      limit.Enabled = enabled;
    });
  }

  addLimit() {
    this.admin.getMerchants().then(merchants => {
      const selectDialog = this.app.dialogue('Select', 'task',
        'Please select Merchant', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Submit'
        });
      selectDialog.afterOpened().subscribe(() => {
        selectDialog.componentInstance.SelectItems = merchants;
      });
      selectDialog.afterClosed().subscribe(() => {
        if (selectDialog.componentInstance.Submit) {
          const mercId = selectDialog.componentInstance.SelectedItem.Id;
          this.references.getGateType().then(allGate => {
            this.admin.getSettingRelatedData(mercId).then(relatedData => {
              const dialog = this.app.dialogue('Limit', 'production_quantity_limits',
                'Create Limit', null, null, {
                  edit: false,
                  width: '40%',
                  Submit: 'Create'
                });
              dialog.afterOpened().subscribe(() => {
                dialog.componentInstance.Limit.get('MercId').setValue(mercId);
                dialog.componentInstance.Limit.get('MercId').disable();
                dialog.componentInstance.PaymentsSystems = relatedData.PaymentSystems;
                dialog.componentInstance.OperationTypes = relatedData.OperationTypes;
                dialog.componentInstance.TerminalsAccess = relatedData.TerminalAccesses;
                dialog.componentInstance.Currencies = relatedData.Currency;
                dialog.componentInstance.GateTypes = allGate;
              });
              dialog.afterClosed().subscribe(() => {
                if (dialog.componentInstance.Submit) {
                  const Indicator = {
                    MercId: dialog.componentInstance.Limit.get('MercId').value,
                    Terminal: dialog.componentInstance.Limit.get('Terminal').value ? dialog.componentInstance.Limit.get('Terminal').value : null,
                    Gate: dialog.componentInstance.Limit.get('Gate').value ? dialog.componentInstance.Limit.get('Gate').value : null,
                    OperType: dialog.componentInstance.Limit.get('OperType').value ? dialog.componentInstance.Limit.get('OperType').value : null,
                    Currency: dialog.componentInstance.Limit.get('Currency').value ? dialog.componentInstance.Limit.get('Currency').value : null,
                    PaymentSystem: dialog.componentInstance.Limit.get('PaymentSystem').value ? dialog.componentInstance.Limit.get('PaymentSystem').value : null,
                    CardNumber: dialog.componentInstance.Limit.get('CardNumber').value ? dialog.componentInstance.Limit.get('CardNumber').value : null,
                  } as Indicator;
                  const Limit = {
                    Type: dialog.componentInstance.Limit.get('Type').value,
                    Days: dialog.componentInstance.Limit.get('Type').value === 'DayCount' ? dialog.componentInstance.Limit.get('Days').value : null,
                    InitDate: dialog.componentInstance.Limit.get('InitDate').value.toJSON(),
                    MaxAmount: dialog.componentInstance.Limit.get('MaxAmount').value,
                    MinAmount: dialog.componentInstance.Limit.get('MinAmount').value,
                    LimitAmount: dialog.componentInstance.Limit.get('LimitAmount').value,
                  } as Limit;
                  this.admin.createLimit(Indicator, Limit)
                    .then(result => {
                      result.Limit.InitDate = new Date(result.Limit.InitDate).toLocaleString('RU');
                      result.Limit.MaxAmount = result.Limit.MaxAmount ? this.app.AmountFormatter(result.Currency).format(result.Limit.MaxAmount) : null;
                      result.Limit.MinAmount = result.Limit.MinAmount ? this.app.AmountFormatter(result.Currency).format(result.Limit.MinAmount) : null;
                      result.Limit.LimitAmount = this.app.AmountFormatter(result.Currency).format(result.Limit.LimitAmount);
                      this.INDICATORS.push(result);
                      this.dataSource = new MatTableDataSource<Indicator>(this.INDICATORS);
                      this.dataSource.paginator = this.paginator;
                    })
                    .catch(() => {

                    });
                }
              });
            });
          });
        }
      });
    });
  }

  deleteLimit(indicator: Indicator) {
    // TODO: Alert Request dialog
    this.admin.deleteLimit(indicator.MercId, indicator.Id)
      .then(() => {
        this.INDICATORS.forEach((item, i) => {
          if (item.Id === indicator.Id) {
            this.INDICATORS.splice(i, 1);
            this.dataSource = new MatTableDataSource<Indicator>(this.INDICATORS);
            this.dataSource.paginator = this.paginator;
          }
        });
      })
      .catch(() => {
      });
  }

  exportData(type: string, name: string, array: any[]) {
    if (array.length > 0) {
      const data = array.map(value => {
        const item = {...value};
        Object.keys(value.Limit).forEach(key => {
          item[key] = value.Limit[key];
        });
        delete item.Limit;
        return item;
      });
      switch (type) {
        case 'xlsx': {
          this.app.exportAsExcelFile(data, name);
          break;
        }
        case 'csv' : {
          this.app.exportAsCsvFile(data, name);
          break;
        }
      }
    }
  }

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('LimitPageSize', this.paginator.pageSize);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
