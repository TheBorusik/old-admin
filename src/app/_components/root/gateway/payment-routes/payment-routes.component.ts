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
  displayedColumns: string[] = ['Id', 'Priority', 'Name', 'Website', 'Currency', 'PaymentMethod', 'Action'];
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
    }[];
  }[];

  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];

  showDetails: boolean;

  BinInfo: BinInfo;

  RoutesCard: boolean;

  DetailRoute: PaymentRoute;

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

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
                  Object.assign(TerminalAccess, terminal);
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
    this.admin.getPaymentRouteRuleRelatedData(MercId, route)
      .then(RelatedData => {
        this.Providers = RelatedData.Providers;
        this.CardCategories = RelatedData.CardCategories;
        this.CardBrands = RelatedData.CardBrands;
        this.CardCountries = RelatedData.CardCountries;
        this.CardTypes = RelatedData.CardTypes;
        this.admin.getPaymentRouteRules(MercId, route)
          .then(rules => {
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

  addRoute() {
    const MercId = this.PaymentRoutesFilter.value.MercId;
    const dialog = this.app.dialogue('Templates', 'add_circle',
      `Add Payment Route for the Merchant ID: ${MercId}`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      AuthId: [null, Validators.required],
      PaymentMethodId: [null, Validators.required],
      Currency: [null, Validators.required],
      Direction: [null, Validators.required],
      Priority: [null, Validators.required],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Website',
          control: 'AuthId',
          options: this.Websites,
          prop: 'AuthId',
          propName: 'Name'
        },
        {
          type: 'select',
          label: 'Payment Method',
          control: 'PaymentMethodId',
          options: this.PaymentMethods,
          prop: 'Id',
          propName: 'Name'
        },
        {
          type: 'select',
          label: 'Currency',
          control: 'Currency',
          options: this.Currencies,
          prop: 'Code',
        },
      ],
      [
        {
          type: 'select',
          label: 'Direction',
          control: 'Direction',
          options: [{Name: 'Payin', Id: 'IN'}, {Name: 'Payout', Id: 'OUT'}],
          prop: 'Id',
          propName: 'Name'
        },
        {
          type: 'number',
          label: 'Priority',
          control: 'Priority',
          max: 100,
          min: 1,
          placeholder: 'Min 1, Max 100'
        }
      ],
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewRoute = {
            MercId,
            ...dialog.componentInstance.FormGroup.value,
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
      });
  }

  copyRoute(route: PaymentRoute) {
    const MercId = this.PaymentRoutesFilter.value.MercId;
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
    this.admin.copyPaymentRoutes(MercId, route.Id, Name)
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
    const MercId = this.PaymentRoutesFilter.value.MercId;
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Route "${route.Id} - ${route.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deletePaymentRoutes(MercId, route)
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
