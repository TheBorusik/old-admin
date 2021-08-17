import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, CommonFee} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatDialog} from "@angular/material/dialog";
import {AddUpdateDialogComponent} from "./add-update-dialog/add-update-dialog.component";

@Component({
  selector: 'app-fees',
  templateUrl: './fees.component.html',
  styleUrls: ['./fees.component.scss']
})
export class FeesComponent implements OnInit {
  fees: CommonFee[] = [];
  dataSource = new MatTableDataSource<CommonFee>(this.fees);
  feeColumns = ['Id', 'Name', 'Rate', 'Min', 'Max', 'Range', 'BeginDate', 'EndDate', 'MercId', 'Operation', 'PaymentSystem', 'Gate', 'Channel', 'Currency', 'Action'];
  message: string;
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;

  constructor(public app: AppService, private admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'gateway';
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
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getFees();
        clearInterval(interval);
      }
    }, 100);
  }

  getFees(): void {
    this.message = 'Getting Common Fees...';
    this.admin.getCommonFees().then(fees => {
      this.fees = fees;
      this.dataSource = new MatTableDataSource<CommonFee>(this.fees);
      this.dataSource.paginator = this.paginator;
    }).catch(error => this.message = error).finally(() => this.message = null);
  }

  addFee(): void {
    const dialogRef = this.dialog.open(AddUpdateDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {
        Action:'ADD'
      }
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.getFees();
    });
  }

  deleteFee(fee: CommonFee): void {
    console.log(fee);
  }

  updateFee(fee: CommonFee): void {
    console.log(fee);

    let rateData=this.fees.filter(x=>x.Id==fee.Id).map(x=>({
      Rate:x.Rate,
      Min:x.Min,
      Max:x.Max,
      RightOperator: x.RightOperator,
      LeftOperator: x.LeftOperator,
      LeftAmount: x.LeftAmount,
      RightAmount: x.RightAmount
    }))

    let data={
      Action: 'UPDATE',
      Id: fee.Id,
      Name: fee.Name,
      Formula: fee.Formula,
      BeginDate: fee.BeginDate,
      EndDate: fee.EndDate,
      MercId: fee.MercId,
      Operation: fee.Operation,
      PaymentSystem: fee.PaymentSystem,
      Gate: fee.Gate,
      Channel: fee.Channel,
      Currency: fee.Currency,
      Country: fee.Country,
      RateData:rateData
    }


    const dialogRef = this.dialog.open(AddUpdateDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: data
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.getFees();
    });
  }

  formatDate = (value: string): string => new Date(value).toLocaleString();

  formatRange(leftAmount?: string, leftOperator?: string, rightOperator?: string, rightAmount?: string) {
    return !leftAmount && !leftOperator && !rightOperator && !rightAmount ? 'Any' : `${leftAmount} ${leftOperator} X ${rightOperator} ${rightAmount}`;
  }

  expiredFee(fee: CommonFee): boolean {
    let endDate = new Date(fee.EndDate);
    let now = new Date();
    return endDate.getTime() < now.getTime();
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

}
