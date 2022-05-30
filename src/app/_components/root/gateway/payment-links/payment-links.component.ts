import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Merchant, PaymentRoute} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-payment-links',
  templateUrl: './payment-links.component.html',
  styleUrls: ['./payment-links.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class PaymentLinksComponent implements OnInit, AfterViewInit {
  PaymentLinks: PaymentRoute[] = [];
  dataSource = new MatTableDataSource<PaymentRoute>(this.PaymentLinks);
  displayedColumns: string[] = [];
  expandedLink: PaymentRoute | null;

  PaymentLinksFilter: FormGroup = this.formBuilder.group({
    MercId: [null, Validators.required],
    AuthId: [null],
    PaymentMethodId: [null],
    Currency: [null],
    TerminalAccessId: [null]
  });

  Merchants: Merchant[] = [];

  Websites: { AuthId: number; Name: string; }[];

  PaymentMethods: {
    Id: number;
    Name: string;
    Directions: string[];
    Logo: string;
  }[];

  Currencies: { Code: string, MinorUnits: number }[];

  TerminalAccesses: {
    Id: number;
    Name: string;
    Provider?: string;
    Enabled: boolean;
    IsActive: boolean;
  }[];

  Providers: {
    Id: number;
    Name: string;
    Terminals: {
      Id: number;
      Name: string;
      Enabled: boolean;
    }[];
  }[];

  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  message: string = 'Please enter the values and click the "Get" button';

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'links';
    this.app.getStorage('LinksPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    // this.ClickListen = (e) => {
    //   e.preventDefault();
    //   if (this.SelectRoute?.MenuTrigger) {
    //     this.SelectRoute.MenuTrigger = false;
    //     this.SelectRoute = null;
    //     document.removeEventListener('click', this.ClickListen);
    //   } else {
    //     document.removeEventListener('click', this.ClickListen);
    //   }
    // };
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('LinksPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }


  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/payment_links');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getMerchants()
          .then(result => {
            this.Merchants = result;
          })
          .catch(() => {
          });
        clearInterval(interval);
      }
    }, 100);
  }

  expandLink(route: PaymentRoute | null) {
    this.expandedLink = route;
  }

  applyFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
