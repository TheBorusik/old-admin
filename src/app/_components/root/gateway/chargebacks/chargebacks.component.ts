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
  displayedColumns: string[] = ['IncomingDate', 'CaseNumber', 'Gate', 'TransactionDate', 'TransactionId',
    'Amount', 'Currency', 'CardNumber', 'CardHolder', 'ProtestType', 'ProtestCode', 'PaymentSystem', 'ProtestTerm'];

  dataSource = new MatTableDataSource<Chargeback>(this.admin.GATEWAY_CHARGEBACKS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'chargebacks';
  }

  ngOnInit(): void {
    // let charge = [{
    //   IncomingDate: '2021-03-31T06:40:34',
    //   CaseNumber: '123',
    //   Gate: 'string',
    //   TransactionDate: '2021-03-31T06:40:34',
    //   TransactionId: '1235454456fds',
    //   Amount: '100',
    //   Currency: 'RUB',
    //   CardNumber: '55555555555555',
    //   CardHolder: 'FD FDS',
    //   ProtestType: 'sdfsdffds',
    //   ProtestCode: '32',
    //   PaymentSystem: 'VISA',
    //   ProtestTerm: 'gfsdfds'
    // } as Chargeback];
    // this.app.exportAsCsvFile(charge, 'ChargebacksExample');
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/chargebacks');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getChargebacks();
        this.sort.direction = 'desc';
        this.sort.active = 'IncomingDate';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getChargebacks() {
    this.admin.getChargebackAll().then(() => {

    });
  }

  addChargebacks() {
    const dialog = this.app.dialogue('Chargebacks', 'chargebacks',
      'Add Chargebacks', null, null, {
        maxWidth: '60%',
        maxHeight: '80%',
        Submit: 'Confirm',
      });
    dialog.afterClosed().subscribe(() => {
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
