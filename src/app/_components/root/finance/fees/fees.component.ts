import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  AdminAreaService,
  FeeGroup,
  FeeGroupMerchant,
  FeeRate,
  Merchant
} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from '@angular/material/dialog';
import {AddUpdateDialogComponent} from './add-update-dialog/add-update-dialog.component';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {AddFeeGroupDialogComponent} from './add-feegroup-dialog/add-fee-group-dialog.component';
import {CdkDragDrop, moveItemInArray} from '@angular/cdk/drag-drop';
import {CloneFeeDialogComponent} from './clone-fee-dialog/clone-fee-dialog.component';
import {Validators} from '@angular/forms';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'app-fees',
  templateUrl: './fees.component.html',
  styleUrls: ['./fees.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class FeesComponent implements OnInit {
  feeMerchants: Merchant[] = [];
  feeGroups: FeeGroup[] = [];
  feeRates: FeeRate[] = [];

  feeGroupSource = new MatTableDataSource<FeeGroup>(this.feeGroups);

  feeMerchantsSource = new MatTableDataSource<Merchant>(this.feeMerchants);
  feeGroupMerchantColumns = ['Id', 'Name', 'Email', 'Action'];
  feeGroupColumns = ['Id', 'Operation', 'FeeType', 'TerminalId', 'Gate', 'Currency', 'Status', 'Action'];
  feeRateColumns = ['Rate', 'Rounding', 'EndDate', 'Amount', 'CardBin', 'CardBrand', 'CardCountry',
    'CardBank', 'CardType', 'CardCategory', 'Action'
  ];
  expandedFeeMerchant: Merchant | null;
  expandedFeeGroup: FeeGroup | null;
  message: string;

  groupsPaginator: MatPaginator;
  groupsPaginatorPageIndex: number;
  groupsPageSize: number;
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;


  constructor(public app: AppService, private admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'fees';
    this.app.getStorage('FeesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
    this.app.getStorage('FeesGroupsPageSize').then(result => {
      this.groupsPageSize = result ? Number(result) : 10;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.feeMerchantsSource.paginator = this.paginator;
      this.app.setStorage('FeesPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }

  @ViewChild('groupspaginator', {static: false}) set GroupPaginator(paginator: MatPaginator) {
    this.groupsPaginator = paginator;
    if (this.groupsPaginator) {
      this.feeGroupSource.paginator = this.groupsPaginator;
      this.app.setStorage('FeesGroupsPageSize', this.groupsPaginator.pageSize);
      if (this.groupsPaginator.pageIndex > 0) {
        this.groupsPaginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/finance/fees');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getFeesMerchants();
        clearInterval(interval);
      }
    }, 100);
  }

  filterFeeGroups(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.feeGroupSource.filter = filterValue.trim().toLowerCase();
  }

  filterFeeMerchants(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.feeMerchantsSource.filter = filterValue.trim().toLowerCase();
  }

  getFeesMerchants(filter?: string): void {
    this.message = 'Getting Fee Merchants...';
    this.admin.getFeesMerchants()
      .then(merchants => {
        this.feeMerchants = merchants;
        this.feeMerchantsSource = new MatTableDataSource<Merchant>(this.feeMerchants);
        // if (this.expandedFeeGroupMerchant) {
        //   this.expandedFeeGroupMerchant = this.feeGroupMerchants.find(x => x.Merchant.Id == this.expandedFeeGroupMerchant.Merchant.Id)
        // }
        this.feeMerchantsSource.paginator = this.paginator;
      })
      .catch(error => this.message = error)
      .finally(() => this.message = null);
  }

  getFeeRates(feeGroup: FeeGroup): void {
    this.admin.getFeeRates(feeGroup)
      .then(result => {
        this.feeRates = result.sort((a, b) => a.Order > b.Order ? 1 : -1);
      })
      .catch(error => this.message = error)
      .finally(() => this.message = null);
  }

  changeOrder(feeRate: FeeRate, feeGroup: FeeGroup, order: number): void {
    this.admin.changeFeeRateOrder({FeeRateId: feeRate.Id, FeeGroupId: feeGroup.Id, Order: order}).then(_ => {
      this.getFeeRates(this.expandedFeeGroup);
    }).catch(error => this.message = error)
      .finally(() => this.message = null);
  }

  cloneFeeTerminal() {
    const dialogRef = this.dialog.open(CloneFeeDialogComponent, {
      width: '70%',
      panelClass: 'dialog',
      data: {}
    });

    dialogRef.afterClosed().subscribe(success => {
      if (success) {
        this.getFeesMerchants();
      }
    });
  }

  addFeeGroup(mercId?: number): void {
    const dialogRef = this.dialog.open(AddFeeGroupDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {
        MercId: mercId
      }
    });

    dialogRef.afterClosed().subscribe(success => {
      if (success) {
        this.getFeesMerchants();
      }
    });
  }

  addFeeRate = (feeGroup: FeeGroup) => {
    const dialogRef = this.dialog.open(AddUpdateDialogComponent, {
      width: '60%',
      height: '90%',
      panelClass: 'dialog',
      data: {feeRate: null, feeGroup, action: 'ADD'}
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.getFeeRates(feeGroup);
    });
  };

  deleteFee(_: FeeGroup): void {
    this.app.say('primary', `Обратитесь к разработчику с причиной необходимости удаления`, 100, null, null, 'OK');
  }

  updateFee(feeGroup: FeeGroup, feeRate: FeeRate): void {

    const dialogRef = this.dialog.open(AddUpdateDialogComponent, {
      width: '60%',
      height: '90%',
      panelClass: 'dialog',
      data: {feeRate, feeGroup, action: 'UPDATE'}
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.getFeeRates(feeGroup);
    });
  }

  expandFeeGroupMerchant(merchant: Merchant | null) {
    if (!merchant) {
      this.expandedFeeMerchant = null;
      this.feeGroups = [];
      this.feeRates = [];
      this.feeGroupSource.data = [];
      this.feeGroupSource.filter = "";
    } else {
      this.admin.getFeeGroups(merchant.Id)
        .then(feeGroups => {
          this.expandedFeeMerchant = merchant;
          this.feeGroups = feeGroups;
          this.feeGroupSource.data = this.feeGroups;
          this.feeGroupSource.filter = "";
          this.feeRates = [];
        })
        .catch(error => this.message = error)
        .finally(() => this.message = null);

    }
  }

  expandFeeGroup(feeGroup: FeeGroup | null) {
    this.feeRates = [];
    this.getFeeRates(feeGroup);
    this.expandedFeeGroup = feeGroup;
  }

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('FeesPageSize', this.paginator.pageSize);
  }

  setGroupsPageSize() {
    this.groupsPageSize = this.groupsPaginator.pageSize;
    this.app.setStorage('FeesGroupsPageSize', this.groupsPaginator.pageSize);
  }

  getRateView = (feeRate: FeeRate) => {
    const {Rate, RateMode, Min, MinMode, Max, MaxMode, Fix, FixMode} = feeRate;

    let result = `${Rate}${RateMode == '%' ? RateMode : ''}; `;

    if (Min) {
      result += `min ${Min}${MinMode == '%' ? MinMode : ''}; `;
    }
    if (Max) {
      result += `max ${Max}${MaxMode == '%' ? MaxMode : ''}; `;
    }
    if (Fix) {
      result += `fix ${Fix}${FixMode == '%' ? FixMode : ''}; `;
    }

    return result;
  };

  getRoundingView = (feeRate: FeeRate) => {
    const {RoundingMode, RoundingDigit} = feeRate;

    return `${RoundingMode}:${RoundingDigit}`;
  };

  getEndDateView = (feeRate: FeeRate) => {
    const endDate = feeRate.Conditions.find(x => x.PropName === 'EndDate');
    return endDate ? endDate.Value : null;
  };

  getAmountView = (feeRate: FeeRate) => {
    const {Conditions} = feeRate;

    const leftCondition = Conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'));
    const rightCondition = Conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'));
    let left = '';
    let right = '';

    if (leftCondition) {
      left = `${leftCondition.Value}${leftCondition.Operator == 'more' ? '<' : '<='}`;
    }

    if (rightCondition) {
      right = `${rightCondition.Operator == 'less' ? '<' : '<='}${rightCondition.Value}`;
    }

    let result = '';

    if (left || right) {
      result += `${left} X ${right}; `;
    }

    return result;
  };

  getConditionView = (feeRate: FeeRate, propName: string) => {
    const {Conditions} = feeRate;
    const condition = Conditions.find(x => x.PropName == propName);

    if (condition?.Value) {
      return `${condition.Operator} \r\n [ ${condition.Value.join(' , ')} ]`;
    }

    return null;
  };

  dropFeeRate = (event: CdkDragDrop<FeeRate[]>, table) => {
    if (event.previousIndex != event.currentIndex) {
      moveItemInArray(this.feeRates, event.previousIndex, event.currentIndex);
      table.renderRows();
      this.changeOrder(event.item.data, this.expandedFeeGroup, event.currentIndex + 1);
    }
  };

  recalculateFees() {
    this.admin.recalculateFeesGetRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'currency_exchange',
        'Recalculate Fees', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Accept'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        MercId: [null, Validators.required],
        Date: this.app.formBuilder.group({
          start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
          end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
        }),
        TerminalAccessIds: [[], Validators.required],
        FeeNames: [[]],
      });
      const filteredTerminals = dialog.componentInstance.FormGroup.get('MercId').valueChanges
        .pipe(
          startWith(''),
          map(MercId => MercId ? this._filtrateTerminals(MercId, result.TerminalAccesses, 'MercId') : [])
        );
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'period',
            label: 'Date',
            control: 'Date'
          },
          {
            type: 'select',
            label: 'Merchant',
            control: 'MercId',
            options: result.Merchants,
            prop: 'Id',
            propName: 'Name'
          }
        ],
        [
          {
            type: 'select',
            label: 'Terminals',
            control: 'TerminalAccessIds',
            options: filteredTerminals,
            async: true,
            multiple: true,
            prop: 'Id',
            propName: 'Name',
          }
        ],
        [
          {
            type: 'select',
            label: 'Fee Type',
            control: 'FeeNames',
            options: result.FeeTypes,
            multiple: true,
            prop: 'Name'
          }
        ]
      ];

      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const recalculateData = {
              ...dialog.componentInstance.FormGroup.value
            };
            const timeZone = -recalculateData.Date.start.getTimezoneOffset() / 60;
            recalculateData['DateFrom'] = new Date(recalculateData.Date.start.getFullYear(), recalculateData.Date.start.getMonth(), recalculateData.Date.start.getDate(), timeZone).toJSON();
            recalculateData['DateTo'] = new Date(recalculateData.Date.end.getFullYear(), recalculateData.Date.end.getMonth(), recalculateData.Date.end.getDate() + 1, 2, 59, 59, timeZone).toJSON();
            delete recalculateData.Date;
            this.admin.recalculateFees(recalculateData).then(() => {
              this.app.say('accent', 'Process started');
            });
          }
        });
    });
  }


  private _filtrateTerminals(value, array, key): { Id: number; Name: string; }[] {
    const filterValue = typeof value === 'string' ? value.toLowerCase() : value;
    return array.filter(option => typeof value === 'string' ? option[key].toLowerCase().includes(filterValue) : option[key] === filterValue);
  }
}
