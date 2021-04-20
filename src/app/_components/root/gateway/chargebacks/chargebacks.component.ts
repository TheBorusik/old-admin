import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, Chargeback} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-chargebacks',
  templateUrl: './chargebacks.component.html',
  styleUrls: ['./chargebacks.component.scss']
})
export class ChargebacksComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['CaseId', 'CreationDate', 'Category', 'ClaimType', 'Code', 'Amount', 'Currency', 'TransactionDate', 'TransactionId', 'OrderId', 'MercId', 'AuthId', 'Deadline'];

  dataSource = new MatTableDataSource<Chargeback>(this.admin.GATEWAY_CHARGEBACKS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'chargebacks';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/chargebacks');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getChargebacks();
        this.sort.direction = 'desc';
        this.sort.active = 'CreationDate';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getChargebacks() {
    this.admin.getChargebackAll().then(result => {
      const Chargebacks = [];
      result.forEach(item => {
        item.Chargeback.CreationDate = new Date(item.Chargeback.CreationDate).toLocaleString();
        item.Chargeback.Deadline = new Date(item.Chargeback.Deadline).toLocaleString();
        item.Transaction.DateTime = new Date(item.Transaction.DateTime).toLocaleString();
        if (item.Chargeback.Amount) {
          item.Chargeback.Amount = (item.Chargeback.Amount / 100).toFixed(2);
        }
        if (item.Chargeback.Fee) {
          item.Chargeback.Fee = (item.Chargeback.Fee / 100).toFixed(2);
        }

        const Chargeback = item.Chargeback;
        Chargeback.Order = item.Transaction;
        Chargebacks.push(Chargeback);
      });
      // result.forEach(item => {
      //
      //   item.Amount = item.Amount / 100;
      //   item.Fee = item.Fee ? item.Fee / 100 : null;
      //   item.AcquiringFee = item.AcquiringFee ? item.AcquiringFee / 100 : null;
      //   item.CreationDate = item.CreationDate ? new Date(item.CreationDate).toLocaleString() : null;
      //   item.TransactionDate = item.TransactionDate ? new Date(item.TransactionDate).toLocaleString() : null;
      //   item.Deadline = item.Deadline ? new Date(item.Deadline).toLocaleString() : null;
      // });
      this.admin.GATEWAY_CHARGEBACKS_DATA = Chargebacks;
      this.dataSource = new MatTableDataSource<Chargeback>(this.admin.GATEWAY_CHARGEBACKS_DATA);
      this.dataSource.sort = this.sort;
      this.message = null;
    });
  }

  addChargebacks() {
    const dialog = this.app.dialogue('Chargebacks', 'chargebacks',
      'Add Chargebacks', null, null, {
        width: '60%',
        height: '80%',
        Submit: 'Confirm',
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const ChargeBacks = dialog.componentInstance.ValidChargeback
        this.admin.addChargeback(ChargeBacks).then(() => {
          this.getChargebacks();
          // this.blockAccountType(result);
          // this.AccountTypes.push(result);
        });
      }
      // ChargeBacks.AddList
    });
  }

  validateChargeback(Chargeback: Chargeback) {
    console.log(Chargeback);
    // ChargeBacks.Validate
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
