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

  getChargebackFile(type, event) {
    this.app.importFromExcelFile(type, event).then(result => {
      console.log(result);
      result.jsonData.forEach(chargeback => {
        console.log(chargeback);
      });
        // order['Amount'] = order['Amount'] ? order['Amount'] : null;
        // order['Currency'] = order['Currency'] ? order['Currency'] : null;
        // order['CardNumber'] = order['CardNumber'] ? order['CardNumber'].toString() : null;
        // order['CardHolder'] = order['CardHolder'] ? order['CardHolder'] : null;
        // order['Website'] = order['Website'] ? order['Website'].toString() : null;
        // order['Terminal'] = order['Terminal'] ? order['Terminal'].toString() : null;
        // order['Error'] = {
        //   Website: null,
        //   Terminal: null,
        //   Amount: null,
        //   CardHolder: null,
        //   CardNumber: null,
        //   Currency: null
        // };
      //   this.personalArea.validationPayouts(order).then(result => {
      //     result.forEach(item => {
      //       order.Error[item.Field] = item.Text;
      //       if (item.Field) {
      //         order['Expand'] = true;
      //         this.PayoutInvalid = true;
      //       }
      //     });
      //   }).catch(() => {
      //     this.app.say('warn', 'Validation error.');
      //   });
      // });
      // this.payoutJson = result.jsonData;
      // this.personalArea.PayOutFile = result.file.name;
    }).catch(() => {
      // this.app.say('warn', 'File error.');
      // this.payoutJson = null;
      // this.personalArea.PayOutFile = null;
    });
  }

  getChargebacks() {

  }

  validateChargeback(Chargeback: Chargeback) {
    // ChargeBacks.Validate
  }

  addChargebacks() {
    // ChargeBacks.AddList
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
