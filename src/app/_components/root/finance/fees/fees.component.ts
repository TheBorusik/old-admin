import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, FeeGroup, FeeRate} from '../../../../_services/admin-area/admin-area.service';
import {MatTable, MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from '@angular/material/dialog';
import {AddUpdateDialogComponent} from './add-update-dialog/add-update-dialog.component';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {AddFeeGroupDialogComponent} from './add-feegroup-dialog/add-fee-group-dialog.component';
import {CdkDragDrop, moveItemInArray} from '@angular/cdk/drag-drop';
import {CloneFeeDialogComponent} from "./clone-fee-dialog/clone-fee-dialog.component";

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
  feeGroups: FeeGroup[] = [];
  @ViewChild('table') table: MatTable<FeeRate>;
  feeRates: FeeRate[] = [];
  dataSource = new MatTableDataSource<FeeGroup>(this.feeGroups);
  feeGroupColumns = ['Id', 'Operation', 'FeeType', 'TerminalId', 'Gate', 'Currency', 'Status', 'Action'];
  feeRateColumns = ['Rate', 'Rounding', 'EndDate', 'Amount', 'CardBin', 'CardBrand', 'CardCountry', 'CardBank', 'CardType', 'CardCategory', 'Action'];
  expandedFeeGroup: FeeGroup | null;
  message: string;
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;

  constructor(public app: AppService, private admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'fees';
    this.app.getStorage('FeesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.dataSource.paginator = this.paginator;
      this.app.setStorage('FeesPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/finance/fees');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getFees();
        clearInterval(interval);
      }
    }, 100);
  }

  getFees(): void {
    this.message = 'Getting Fee Groups...';
    this.admin.getFeeGroups().then(result => {
      this.feeGroups = result;
      this.dataSource = new MatTableDataSource<FeeGroup>(this.feeGroups);
      this.dataSource.paginator = this.paginator;
    }).catch(error => this.message = error).finally(() => this.message = null);
  }

  getFeeRates(feeGroup: FeeGroup): void {
    this.admin.getFeeRates(feeGroup).then(result => {
      this.feeRates = result.sort((a, b) => a.Order > b.Order ? 1 : -1);
    }).catch(error => this.message = error)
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
        this.getFees();
      }
    });
  }

  addFeeGroup(): void {
    const dialogRef = this.dialog.open(AddFeeGroupDialogComponent, {
      width: '60%',
      height: '90%',
      panelClass: 'dialog',
      data: {}
    });

    dialogRef.afterClosed().subscribe(success => {
      if (success) {
        this.getFees();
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

  expandFee(feeGroup: FeeGroup | null) {
    this.feeRates = [];
    this.getFeeRates(feeGroup);
    this.expandedFeeGroup = feeGroup;
  }

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('FeesPageSize', this.paginator.pageSize);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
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

    // return endDate ? new Date(endDate.Value).toLocaleDateString() : null;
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

  dropFeeRate = (event: CdkDragDrop<FeeRate[]>) => {
    const prevIndex = this.feeRates.findIndex((d) => d === event.item.data);
    if (prevIndex != event.currentIndex) {
      moveItemInArray(this.feeRates, prevIndex, event.currentIndex);
      this.table.renderRows();

      this.changeOrder(event.item.data, this.expandedFeeGroup, event.currentIndex + 1);
    }
  };

}
