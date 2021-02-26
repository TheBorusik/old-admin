import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {RateFactoryService, Type} from '../../../../_services/rate-factory/rate-factory.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-payment-system-types',
  templateUrl: './payment-system-types.component.html',
  styleUrls: ['./payment-system-types.component.scss']
})
export class PaymentSystemTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Id', 'Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.rateFactory.RATE_FACTORY_PAYMENT_SYSTEM_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public rateFactory: RateFactoryService) {
    this.app.MenuActive = 'rateFactory';
    this.app.MenuActiveItem = 'payment-system-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/rate-factory/payment-system-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getPaymentSystemType();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getPaymentSystemType() {
    this.message = 'Getting Operation Type...';
    this.rateFactory.getPaymentSystemType().then(resolve => {
      this.rateFactory.RATE_FACTORY_PAYMENT_SYSTEM_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<Type>(this.rateFactory.RATE_FACTORY_PAYMENT_SYSTEM_TYPE_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'Id';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error';
      if (reject) {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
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

}
