import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, BinInfo, Merchant, PaymentRoute} from '../../../../_services/admin-area/admin-area.service';
import {ReferencesService} from '../../../../_services/references/references.service';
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
  displayedColumns: string[] = ['Id', 'Priority', 'Name', 'MercId', 'Website', 'Currency', 'PaymentSystem', 'Action'];
  expandedRoute: PaymentRoute | null;
  SelectRoute: PaymentRoute;

  routeRequest: boolean;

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
  TerminalAccesses: { Id: number; Name: string; Provider?: string; }[];

  Providers: {
    Id: number;
    Name: string;
    Terminals: {
      Id: number;
      Name: string;
    }[];
  }[];

  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];

  showDetails: boolean;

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


  RoutesCard: boolean;
  editedRoute: boolean;

  DetailRoute: PaymentRoute;

  paginator: MatPaginator;
  settingPaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  settingPaginatorPageIndex: number = 0;
  pageSize: number;
  settingPageSize: number;


  message: string = 'Please enter the values and click the "Get" button';

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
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
    const MercId = this.PaymentRoutesFilter.value.MercId;
    this.admin.getPaymentRoutesRelatedData(MercId).then(result => {
      this.Websites = result.Websites;
      this.Currencies = result.Currencies;
      this.PaymentMethods = result.PaymentMethods;
      this.TerminalAccesses = result.TerminalAccesses;
      this.PaymentRoutes = [];
      this.updateView();
    }).catch(() => {
      this.Websites = [];
      this.Currencies = [];
      this.PaymentMethods = [];
      this.TerminalAccesses = [];
      this.PaymentRoutes = [];
      this.updateView();
    });
  }

  getList() {
    this.message = 'Getting Data...';
    const MercId = this.PaymentRoutesFilter.value.MercId;
    const Filter = {
      ...this.PaymentRoutesFilter.value
    };
    delete Filter.MercId;
    this.admin.getAllPaymentRoutes(MercId, Filter).then(result => {
      result.forEach(route => {
        this.updateRouteView(route);
      });
      this.PaymentRoutes = result;
      this.updateView();
      this.message = null;
    });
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
      if (a.Priority > b.Priority) {
        return 1;
      }
      if (a.Priority < b.Priority) {
        return -1;
      }
      return 0;
    });
    route.Rules.forEach(Rule => {
      this.TerminalAccesses.forEach(TerminalAccess => {
        if (Rule.TerminalAccessId === TerminalAccess.Id) {
          if (this.Providers) {
            this.Providers.forEach(provider => {
              provider.Terminals.forEach(terminal => {
                if (TerminalAccess.Id === terminal.Id) {
                  TerminalAccess['Provider'] = provider.Name;
                }
              });
            });
          }
          Rule.TerminalAccess = TerminalAccess;
        }
      });
      const BinCountries = [];
      Rule.BinCountries?.forEach(item => {
        this.CardCountries?.forEach(country => {
          if (item === country.Alpha3) {
            BinCountries.push(country.Name);
          }
        });
      });
      Rule.BinCountriesView = BinCountries;
      const IPCountries = [];
      Rule.IPCountries?.forEach(item => {
        this.CardCountries?.forEach(country => {
          if (item === country.Alpha3) {
            IPCountries.push(country.Name);
          }
        });
      });
      Rule.IPCountriesView = IPCountries;
    });
  }

  setRoutPriority(route: PaymentRoute, direction: 'Up' | 'Down') {
    const MercId = this.PaymentRoutesFilter.value.MercId;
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
    this.admin.setPriorityPaymentRoutes(MercId, route).then(result => {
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

  setRoutState(route: PaymentRoute) {
    const MercId = this.PaymentRoutesFilter.value.MercId;
    this.admin.setStatePaymentRoutes(MercId, route).then(result => {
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
    const MercId = this.PaymentRoutesFilter.value.MercId;
    this.admin.getPaymentRouteRules(MercId, route)
      .then(rules => {
        this.admin.getPaymentRouteRuleRelatedData(MercId, route)
          .then(RelatedData => {
            this.Providers = RelatedData.Providers;
            this.CardCategories = RelatedData.CardCategories;
            this.CardBrands = RelatedData.CardBrands;
            this.CardCountries = RelatedData.CardCountries;
            this.CardTypes = RelatedData.CardTypes;
            route.Rules = rules;
            this.updateRouteView(route);
            this.DetailRoute = route;
            this.app.navigate('/home/gateway/payment_routes/detail/' + route.Id);
          })
          .catch(() => {
          });
      })
      .catch(() => {
      });
  }

  copyRoute(route: PaymentRoute) {
    const nowDate = new Date().toLocaleDateString('RU');
    let DayCount = 1;
    this.PaymentRoutes.forEach(item => {
      if (item.Name?.includes(nowDate)) {
        DayCount++;
      }
    });
    const Name = this.PaymentMethods.find(item => item.Id === route.PaymentMethodId).Name
      + ' ' + route.Currency
      + ' ' + nowDate + '-' + DayCount;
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
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      `Confirm deletion`, `Do you want to delete a route "${route.Id} - ${route.Name}" ?`, null, {Submit: 'Yes, delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deletePaymentRoutes(route)
          .then(() => {
            this.PaymentRoutes.forEach((item, i) => {
              item.Conflict = false;
              if (item.Id === route.Id) {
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


  createRoute() {
    if (!this.RouteForm.invalid) {
      const NewRoute = {
        ...this.RouteForm.value,
        Name: '',
        State: 'NotConfigured'
      };
      const nowDate = new Date().toLocaleDateString('RU');
      let DayCount = 1;
      this.PaymentRoutes.forEach(item => {
        if (item.Name?.includes(nowDate)) {
          DayCount++;
        }
      });
      NewRoute.Name = this.PaymentMethods.find(item => item.Id === NewRoute.PaymentMethodId).Name
        + ' ' + NewRoute.Currency
        + ' ' + nowDate + '-' + DayCount;
      this.routeRequest = true;
      this.admin.addPaymentRoutes(NewRoute).then(result => {
        this.Websites.forEach(Website => {
          if (result.AuthId === Website.AuthId) {
            result.Website = Website;
          }
        });
        this.PaymentMethods.forEach(PaymentMethod => {
          if (result.PaymentMethodId === PaymentMethod.Id) {
            result.PaymentMethod = PaymentMethod;
          }
        });
        this.PaymentRoutes.push(result);
        this.updateView();
        // this.closeRouteDrawer();
        this.routeRequest = false;
        this.app.say('accent', `Route "${result.Id} - ${result.Name}" created.`);
      }).catch(() => {
        this.routeRequest = false;
      });
    }
  }

  // addRoute(Filtered?: boolean) {
  //   this.routeDrawerTitle = 'Add Payment Route';
  //   this.RouteForm = this.formBuilder.group({
  //     AuthId: [this.Filter?.AuthId && Filtered ? this.Filter.AuthId : null, Validators.required],
  //     Currency: [this.Filter?.Currency && Filtered ? this.Filter.Currency : null, Validators.required],
  //     PaymentMethodId: [this.Filter?.PaymentMethodId && Filtered ? this.Filter.PaymentMethodId : null, Validators.required],
  //     Direction: [null, Validators.required],
  //     Priority: [null, Validators.required]
  //   });
  //   this.routeDrawer.open();
  //   this.app.isBackdrop = true;
  // }
  //
  // setAmountRules() {
  //   if (this.RuleForm.get('FixAmount').value) {
  //     this.RuleForm.get('MinAmount').setValue(null);
  //     this.RuleForm.get('MinAmount').disable();
  //     this.RuleForm.get('MaxAmount').setValue(null);
  //     this.RuleForm.get('MaxAmount').disable();
  //   } else if (this.RuleForm.get('MinAmount').value || this.RuleForm.get('MaxAmount').value) {
  //     this.RuleForm.get('FixAmount').setValue(null);
  //     this.RuleForm.get('FixAmount').disable();
  //   } else {
  //     this.RuleForm.get('FixAmount').enable();
  //     this.RuleForm.get('MinAmount').enable();
  //     this.RuleForm.get('MaxAmount').enable();
  //   }
  // }
  //
  // getBinInfo(bin: string) {
  //   if (bin.match(RegExp('^([0-9]{2}){3,4}$'))) {
  //     this.admin.getBinInfo(bin).then(result => {
  //       this.BinInfo = result;
  //     }).catch(() => {
  //       this.BinInfo = null;
  //     });
  //   }
  // }
  //
  // getCardBanksInfo(value: string) {
  //   if (value.match(RegExp('^([a-zA-Z]{3,})$'))) {
  //     this.admin.getBankInfo(value).then(result => {
  //       this.CardBanksInfo = result;
  //     }).catch(() => {
  //       this.BinInfo = null;
  //     });
  //   }
  // }

}
