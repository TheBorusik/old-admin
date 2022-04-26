import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Auth, BinInfo, Country, Merchant, PaymentRoute} from '../../../../_services/admin-area/admin-area.service';
import {Currency, ReferencesService, Type} from '../../../../_services/references/references.service';
import {FormBuilder, FormGroup, Validator, Validators} from '@angular/forms';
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
  displayedColumns: string[] = ['Id', 'Priority', 'Name', 'MercId', 'Website', 'Currency', 'PaymentSystem', 'Action'];
  expandedRoute: PaymentRoute | null;
  SelectRoute: PaymentRoute;

  PaymentRoutesFilter: FormGroup = this.formBuilder.group({
    MercId: [null, Validators.required],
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

  RouteForm: FormGroup;
  ProviderForm: FormGroup;
  RuleForm: FormGroup;
  BinInfo: BinInfo;
  CountryForm: FormGroup;
  AvailableCountries: { Id: string; Name: string; }[];
  RuleTypes: {
    Id: number;
    Name: string;
    Description: string;
    Disable: boolean;
  }[];
  RulePeriod: string[] = ['Day', 'Week', 'Month'];
  Providers: {
    Provider: {
      Id: number;
      Name: string;
    };
    Terminals: {
      ProviderName: string;
      TerminalAccessId: number;
      Currency: string;
      MinorUnits: number;
      Name: string;
    }[];
  }[];

  RoutesCard: boolean;
  editedRoute: boolean;

  DetailRoute: PaymentRoute;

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
    const MercId = this.PaymentRoutesFilter.get('MercId').value;
    this.Websites = [];
    this.admin.getMerchantAuth(MercId).then(result => {
      this.Websites = this.Websites.concat(result);
    });
  }

  getList() {
    const filter = this.PaymentRoutesFilter.value;
    this.admin.getPaymentRoutesRelatedData(filter.MercId).then(result => {
      console.log(result);
    });
    this.admin.getAllPaymentRoutes(filter.MercId, filter).then(result => {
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

  setRoutState(route: PaymentRoute) {
    this.admin.setStatePaymentRoutes(route).then(result => {
      route.State = result.State;
      this.DetailRoute.State = result.State;
      this.PaymentRoutes.forEach(item => {
        if (item.Id === result.Id) {
          Object.assign(item, result);
        }
      });
      this.updateView();
    }).catch(() => {
    });
  }

  getRoutDetail(route: PaymentRoute) {
    this.admin.getPaymentRoute(route)
      .then(result => {
        this.admin.getTerminalList(result.Website.Id, result.PaymentSystem, result.Currency, result.Countries)
          .then(providers => {
            providers.forEach(item => {
              item.Provider.Name = item.Provider.Name === '' ? 'Other' : item.Provider.Name;
            });
            this.Providers = providers;
            this.updateRouteView(result);
            this.DetailRoute = result;
            this.app.navigate('/home/gateway/routes/detail/' + result.Id);
          })
          .catch(() => {
          });
      })
      .catch(() => {
      });
  }

  updateRoute(route: PaymentRoute) {
    const UpdatedRoute = JSON.parse(JSON.stringify(route));
    UpdatedRoute.Countries = [];
    route.Countries.forEach(item => {
      this.Countries.forEach(country => {
        if (item === country.Name) {
          UpdatedRoute.Countries.push(country.Id);
        }
      });
    });
    UpdatedRoute.Terminals.forEach(terminal => {
      terminal.Rules.forEach(rule => {
        rule.Amount = Number(rule.Amount * Math.pow(10, route.MinorUnits));
      });
      if (terminal.New) {
        delete terminal.Id;
        delete terminal.New;
      }
      delete terminal.Conflict;
    });
    delete UpdatedRoute.Conflict;
    delete UpdatedRoute.MenuTrigger;
    this.admin.updatePaymentRoutes(UpdatedRoute).then(result => {
      Object.assign(route, result);
      this.DetailRoute = result;
      this.PaymentRoutes.forEach(item => {
        if (item.Id === result.Id) {
          Object.assign(item, result);
        }
      });
      this.updateRouteView(route);
      this.editedRoute = false;
      this.app.say('accent', `Route "${UpdatedRoute.Id} - ${UpdatedRoute.Name}" updated.`);
    });
  }

  copyRoute(route: PaymentRoute) {
    const nowDate = new Date().toLocaleDateString('RU');
    let DayCount = 1;
    this.PaymentRoutes.forEach(item => {
      if (item.Name.includes(nowDate)) {
        DayCount++;
      }
    });
    const Name = route.PaymentSystem + ' ' + route.Currency + ' ' + nowDate + '-' + DayCount;
    this.admin.copyPaymentRoutes(route.Id, Name)
      .then(result => {
        this.updateRouteView(result);
        this.PaymentRoutes.push(result);
        this.updateView();
        this.app.say('accent', `Route copied with "${result.Id} - ${Name}".`, 5);
      })
      .catch(() => {
      });
  }

  deleteRoute(route: PaymentRoute) {
    const dialog = this.app.dialogue('SubmitWarn', null,
      `Confirm deletion`, `Do you want to delete a route "${route.Id} - ${route.Name}" ?`, null, {Submit: 'Yes, delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deletePaymentRoutes(route)
          .then(result => {
            this.PaymentRoutes.forEach((item, i) => {
              item.Conflict = false;
              if (item.Id === result.Id) {
                this.PaymentRoutes.splice(i, 1);
              }
            });
            this.updateView();
            this.app.say('accent', `Route "${route.Id} - ${route.Name}" deleted.`);
          })
          .catch(() => {
          });
      }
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

  // AdminArea.PaymentRoute.Add
  // AdminArea.PaymentRoute.ChangeState
  // AdminArea.PaymentRoute.Delete
  // AdminArea.PaymentRoute.GetAll
  // AdminArea.PaymentRoute.GetRelatedData
  // AdminArea.PaymentRoute.Rule.Add
  // AdminArea.PaymentRoute.Rule.Delete
  // AdminArea.PaymentRoute.Rule.GetAll
  // AdminArea.PaymentRoute.Rule.GetRelatedData
  // AdminArea.PaymentRoute.Rule.Update
  //
  // все методы дополнительно принимают на вход обязательный параметр MercId. В остальном - полностью идентичны методам с префиксом PersonalArea
}
