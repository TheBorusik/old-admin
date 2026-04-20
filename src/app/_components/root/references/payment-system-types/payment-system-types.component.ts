import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-payment-system-types',
  templateUrl: './payment-system-types.component.html',
  styleUrls: ['./payment-system-types.component.scss']
})
export class PaymentSystemTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.PAYMENT_SYSTEM_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'payment-system-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/payment-system-type');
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
    this.references.getPaymentSystemType().then(resolve => {
      this.references.PAYMENT_SYSTEM_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<Type>(this.references.PAYMENT_SYSTEM_TYPE_DATA);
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
