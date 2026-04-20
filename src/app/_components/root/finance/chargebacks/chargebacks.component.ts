import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, Chargeback} from '../../../../_services/admin-area/admin-area.service';
import {MatSort, Sort} from '@angular/material/sort';
import {AppService, Directories} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-chargebacks',
  templateUrl: './chargebacks.component.html',
  styleUrls: ['./chargebacks.component.scss']
})
export class ChargebacksComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['CaseId', 'CreationDate', 'Category', 'ClaimType', 'Code', 'Amount', 'Currency', 'TransactionDate', 'TransactionId', 'MercId', 'AuthId', 'Deadline'];

  dataSource = new MatTableDataSource<Chargeback>(this.admin.GATEWAY_CHARGEBACKS_DATA);
  @ViewChild(MatSort, {static: true}) set Sort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
      this.app.dataSort(this.dataSource, Directories.Chargebacks);
      const sortState: Sort = {active: 'CreationDate', direction: 'desc'};
      sort.active = sortState.active;
      sort.direction = sortState.direction;
      sort.sortChange.emit(sortState);
    }
  }

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'chargebacks';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/finance/chargebacks');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getChargebacks();
        clearInterval(interval);
      }
    }, 100);
  }

  getChargebacks() {
    this.admin.getChargebackAll().then(result => {
      const Chargebacks = [];
      result.forEach(item => {
        item.Chargeback.CreationDate = new Date(item.Chargeback.CreationDate).toLocaleString('RU');
        item.Chargeback.Deadline = new Date(item.Chargeback.Deadline).toLocaleString('RU');
        item.Transaction.DateTime = new Date(item.Transaction.DateTime).toLocaleString('RU');
        if (item.Chargeback.Amount) {
          item.Chargeback.Amount = (item.Chargeback.Amount / 100);
        }
        if (item.Chargeback.Fee) {
          item.Chargeback.Fee = (item.Chargeback.Fee / 100);
        }

        const Chargeback = item.Chargeback;
        Chargeback.Order = item.Transaction;
        Chargebacks.push(Chargeback);
      });
      // result.forEach(item => {
      //   item.Amount = item.Amount / 100;
      //   item.Fee = item.Fee ? item.Fee / 100 : null;
      //   item.AcquiringFee = item.AcquiringFee ? item.AcquiringFee / 100 : null;
      //   item.CreationDate = item.CreationDate ? new Date(item.CreationDate).toLocaleString('RU') : null;
      //   item.TransactionDate = item.TransactionDate ? new Date(item.TransactionDate).toLocaleString('RU') : null;
      //   item.Deadline = item.Deadline ? new Date(item.Deadline).toLocaleString('RU') : null;
      // });
      this.admin.GATEWAY_CHARGEBACKS_DATA = Chargebacks;
      this.dataSource.data = this.admin.GATEWAY_CHARGEBACKS_DATA;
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
        const ChargeBacks = dialog.componentInstance.ValidChargebacks;
        this.admin.addChargeback(ChargeBacks).then(() => {
          this.getChargebacks();
          // this.blockAccountType(result);
          // this.AccountTypes.push(result);
        });
      }
      // ChargeBacks.AddList
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
