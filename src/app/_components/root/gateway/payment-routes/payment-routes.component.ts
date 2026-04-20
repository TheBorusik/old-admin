import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, BinInfo, Merchant, PaymentRoute} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-payment-routes',
  templateUrl: './payment-routes.component.html',
  styleUrls: ['./payment-routes.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class PaymentRoutesComponent implements OnInit, AfterViewInit {
  ClickListen;
  PaymentRoutes: PaymentRoute[] = [];
  dataSource = new MatTableDataSource<PaymentRoute>(this.PaymentRoutes);
  displayedColumns: string[] = ['Id', 'Name', 'Website', 'Currency', 'PaymentMethod', 'Action'];
  expandedRoute: PaymentRoute | null;
  SelectRoute: PaymentRoute;

  PaymentRoutesFilter: FormGroup = this.formBuilder.group({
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


  showDetails: boolean;

  BinInfo: BinInfo;

  RoutesCard: boolean;

  DetailRoute: PaymentRoute;

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  message: string = 'Please enter the values and click the "Get" button';

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'routes';
    this.app.getStorage('RoutesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('RoutesCardView').then(result => {
      this.RoutesCard = result === 'true';
    });
    this.ClickListen = (e) => {
      e.preventDefault();
      if (this.SelectRoute?.MenuTrigger) {
        this.SelectRoute.MenuTrigger = false;
        this.SelectRoute = null;
        document.removeEventListener('click', this.ClickListen);
      } else {
        document.removeEventListener('click', this.ClickListen);
      }
    };
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('RoutesPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/payment_routes');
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

  getRelatedData() {
    this.PaymentRoutesFilter.get('AuthId').setValue(null);
    this.PaymentRoutesFilter.get('PaymentMethodId').setValue(null);
    this.PaymentRoutesFilter.get('Currency').setValue(null);
    this.PaymentRoutesFilter.get('TerminalAccessId').setValue(null);
    const MercId = this.PaymentRoutesFilter.value.MercId;
    this.admin.getPaymentRoutesRelatedData(MercId).then(result => {
      this.Websites = result.Websites;
      this.Currencies = result.Currencies;
      this.PaymentMethods = result.PaymentMethods;
      this.TerminalAccesses = result.TerminalAccesses;
      this.getRoutes();
    }).catch(() => {
      this.Websites = [];
      this.Currencies = [];
      this.PaymentMethods = [];
      this.TerminalAccesses = [];
      this.getRoutes();
    });
  }

  getRoutes() {
    this.message = 'Getting Data...';
    const MercId = this.PaymentRoutesFilter.value.MercId;
    const Filter = {
      ...this.PaymentRoutesFilter.value
    };
    delete Filter.MercId;
    this.admin.getAllPaymentRoutes(MercId, Filter).then(result => {
      if (result.length > 0) {
        this.message = null;
      } else {
        this.message = 'No Data! Please enter other values and click the "Get" button or Add New Route';
      }
      result.forEach(route => {
        this.updateRouteView(route);
      });
      this.PaymentRoutes = result;
      this.updateView();
    });
  }

  getRoutDetail(route: PaymentRoute) {
    const MercId = this.PaymentRoutesFilter.value.MercId;
    this.admin.getPaymentRouteRules(MercId, route)
      .then(rulesView => {
        route.Rules = rulesView;
        this.updateRouteView(route);
        this.DetailRoute = route;
        this.app.navigate('/home/gateway/payment_routes/detail/' + route.Id);
      })
      .catch(() => {
      });
  }

  routeMenu(route: PaymentRoute) {
    if (this.SelectRoute && route.Id === this.SelectRoute.Id) {
      document.removeEventListener('click', this.ClickListen);
      this.SelectRoute['MenuTrigger'] = false;
      this.SelectRoute = null;
    } else if (this.SelectRoute && route.Id !== this.SelectRoute.Id) {
      document.removeEventListener('click', this.ClickListen);
      this.SelectRoute['MenuTrigger'] = false;
      route['MenuTrigger'] = true;
      this.SelectRoute = route;
      setTimeout(() => {
        document.addEventListener('click', this.ClickListen);
      }, 100);
    } else {
      route['MenuTrigger'] = true;
      this.SelectRoute = route;
      setTimeout(() => {
        document.addEventListener('click', this.ClickListen);
      }, 100);
    }
  }

  updateView() {
    this.PaymentRoutes = this.app.MultipleSort(this.PaymentRoutes, [
      {name: 'AuthId', direction: 'asc'},
      {name: 'Direction', direction: 'asc'},
      {name: 'PaymentMethodId', direction: 'asc'},
      {name: 'Currency', direction: 'asc'},
      {name: 'Priority', direction: 'desc'}]);
    this.PaymentRoutes.forEach(route => {
      this.PaymentRoutes.forEach(item => {
        if (item.Id !== route.Id) {
          if (item.Priority === route.Priority &&
            item.Direction === route.Direction &&
            item.AuthId === route.AuthId &&
            item.PaymentMethodId === route.PaymentMethodId &&
            item.Currency === route.Currency) {
            route.Conflict = true;
            item.Conflict = true;
          }
        }
      });
    });
    this.dataSource = new MatTableDataSource<PaymentRoute>(this.PaymentRoutes);
  }

  updateRouteView(route: PaymentRoute) {
    this.Websites.forEach(Website => {
      if (route.AuthId === Website.AuthId) {
        route.Website = Website;
      }
    });
    this.PaymentMethods.forEach(PaymentMethod => {
      if (route.PaymentMethodId === PaymentMethod.Id) {
        route.PaymentMethod = PaymentMethod;
      }
    });
    route.Rules.sort((a, b) => {
      if (a.Rule.Priority > b.Rule.Priority) {
        return -1;
      }
      if (a.Rule.Priority < b.Rule.Priority) {
        return 1;
      }
      return 0;
    });
    route.Rules.forEach(Rule => {
      this.TerminalAccesses.forEach(TerminalAccess => {
        if (Rule.Rule.TerminalAccessId === TerminalAccess.Id) {
          Rule.Rule.TerminalAccess = TerminalAccess;
        }
      });
      const BinCountries = [];
      Rule.Rule.BinCountries?.forEach(item => {
        BinCountries.push(item);
      });
      Rule.Rule.BinCountriesView = BinCountries;
      const IPCountries = [];
      Rule.Rule.IPCountries?.forEach(item => {
        IPCountries.push(item);
      });
      Rule.Rule.IPCountriesView = IPCountries;
    });
  }

  expandRoute(route: PaymentRoute | null) {
    this.expandedRoute = route;
  }

  setCardView(select) {
    this.RoutesCard = select.value;
    this.app.setStorage('RoutesCardView', select.value);
  }

  applyFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
