import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Auth, Country, Merchant, PaymentRoute} from '../../../../_services/admin-area/admin-area.service';
import {Currency, ReferencesService, Type} from '../../../../_services/references/references.service';
import {FormBuilder, FormGroup} from '@angular/forms';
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
  PaymentRoutes: PaymentRoute[] = [];
  dataSource = new MatTableDataSource<PaymentRoute>(this.PaymentRoutes);
  displayedColumns: string[] = ['Id', 'Priority', 'Name', 'MercId', 'Website', 'Currency', 'PaymentSystem', 'Action'];
  expandedRoute: PaymentRoute | null;

  PaymentRoutesFilter: FormGroup = this.formBuilder.group({
    MercIdList: [[]],
    Country: [null],
    Currency: [null],
    PaymentSystem: [null],
    Website: [null]
  });

  Merchants: Merchant[] = [];
  Currencies: Currency[] = [];
  PaymentSystems: Type[] = [];
  Websites: Auth[] = [];
  Countries: Country[] = [];

  RoutesCard: boolean;

  paginator: MatPaginator;
  settingPaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  settingPaginatorPageIndex: number = 0;
  pageSize: number;
  settingPageSize: number;

  constructor(private formBuilder: FormBuilder, public app: AppService, private admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'routes';
    this.app.getStorage('RoutesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('RoutesCardView').then(result => {
      this.RoutesCard = result === 'true';
    });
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
    this.app.navigate('home/gateway/routes');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getMerchants()
          .then(result => {
            this.Merchants = result;
            this.references.getCurrencies()
              .then(result => {
                this.Currencies = result;
                this.references.getPaymentSystemType()
                  .then(result => {
                    this.PaymentSystems = result;
                    this.admin.getCountries()
                      .then(result => {
                        this.Countries = result;
                        this.getList();
                      })
                      .catch(() => {
                      });
                  })
                  .catch(() => {
                  });
              })
              .catch(() => {
              });
          })
          .catch(() => {
          });
        clearInterval(interval);
      }
    }, 100);
  }

  getWebsites() {
    const MercIds = this.PaymentRoutesFilter.get('MercIdList').value;
    this.Websites = [];
    MercIds.forEach(MercId => {
      this.admin.getMerchantAuth(MercId).then(result => {
        this.Websites = this.Websites.concat(result);
      });
    });
  }

  getList() {
    const filter = this.PaymentRoutesFilter.value;
    filter.MercIdList = filter.MercIdList?.length > 0 ? filter.MercIdList : null;
    this.admin.getPaymentRoutes(filter).then(result => {
      result.forEach(route => {
        this.updateRouteView(route);
      });
      this.PaymentRoutes = result;
      this.updateView();
    });
  }

  updateView() {
    this.PaymentRoutes = this.app.MultipleSort(this.PaymentRoutes, [
      {name: 'MercId', direction: 'desc'},
      {name: 'Website', direction: 'asc', subName: 'Id'},
      {name: 'PaymentSystem', direction: 'asc'},
      {name: 'Currency', direction: 'asc'},
      {name: 'Priority', direction: 'desc'}]);
    this.PaymentRoutes.forEach(route => {
      this.PaymentRoutes.forEach(item => {
        if (item.Id !== route.Id) {
          if (item.Priority === route.Priority &&
            item.Website.Id === route.Website.Id &&
            item.PaymentSystem === route.PaymentSystem &&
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
    this.Countries.forEach(country => {
      route.Countries.forEach((item, i) => {
        if (country.Alpha3 === item) {
          route.Countries.splice(i, 1);
          route.Countries.push(country.Name);
        }
      });
    });
    this.Merchants.forEach(merchant => {
      if (route.MercId === merchant.Id) {
        route.MercName = merchant.Name;
      }
    });
    route.Terminals.sort((a, b) => {
      if (a.Priority > b.Priority) {
        return -1;
      }
      if (a.Priority < b.Priority) {
        return 1;
      }
      return 0;
    });
    route.Terminals.forEach(terminal => {
      terminal.Rules.sort((a, b) => {
        if (a.Type > b.Type) {
          return -1;
        }
        if (a.Type < b.Type) {
          return 1;
        }
        return 0;
      });
      terminal.Rules.forEach(rule => {
        rule.Amount = (rule.Amount / Math.pow(10, route.MinorUnits)).toFixed(2);
      });
    });
  }

  setRoutPriority(route: PaymentRoute, direction: 'Up' | 'Down') {
    const priority = route.Priority;
    route.Conflict = false;
    switch (direction) {
      case 'Up': {
        route.Priority++;
        break;
      }
      case 'Down': {
        route.Priority--;
        break;
      }
    }
    this.admin.setPriorityPaymentRoutes(route).then(result => {
      route.Priority = result.Priority;
      this.PaymentRoutes.forEach(item => {
        if (item.Id !== result.Id) {
          item.Conflict = false;
        }
      });
      this.updateView();
    }).catch(() => {
      route.Priority = priority;
    });
  }

  applyFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  expandRoute(route: PaymentRoute | null) {
    this.expandedRoute = route;
  }

  RoutesCardView(select) {
    this.RoutesCard = select.value;
    this.app.setStorage('RoutesCardView', select.value);
  }
}
