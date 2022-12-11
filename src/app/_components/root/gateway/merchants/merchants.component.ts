import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  AdminAreaService,
  Auth,
  AuthMethod,
  CheckoutPage,
  Country,
  Indicator,
  Limit,
  Merchant,
  Operator,
  PaymentRoute,
  PaymentRouteRule,
  PermissionRole,
  Provider,
  Terminal,
  Ticket,
  TicketMessage,
  Transaction
} from '../../../../_services/admin-area/admin-area.service';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatMenuTrigger} from '@angular/material/menu';
import {SubscriptionLike} from 'rxjs';
import {WebSocketService} from '../../../../_services/web-socket/web-socket.service';
import {Currency, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {EventTypes} from '../../../../_services/web-socket/socket-model';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'app-merchants',
  templateUrl: './merchants.component.html',
  styleUrls: ['./merchants.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class MerchantsComponent implements OnInit, OnDestroy {
  ClickListen;
  eventSub: SubscriptionLike;

  menuTopLeftPosition = {x: '0', y: '0'};
  RightClickListen;

  MERCHANTS: Merchant[] = [];
  displayedColumns = ['Id', 'Name', 'Phone', 'Email', 'Action'];
  ticketColumns = ['Id', 'Website', 'Reason', 'Created', 'Status', 'Action'];
  websiteColumns = ['AuthId', 'Name', 'SuccessUrl', 'FailedUrl', 'Action'];
  methodColumns = ['Id', 'PermissionId', 'ApiUrl', 'Method', 'PaymentMethod', 'Operation', 'Action'];
  permissionRolesColumns = ['Name', 'Action'];
  operatorColumns = ['AuthId', 'Name', 'Email', 'Phone', 'Action'];
  limitsColumns = ['Id', 'InitDate', 'Terminal', 'Type', 'Days', 'LimitAmount', 'MinAmount', 'MaxAmount', 'Currency', 'Gate',
    'OperType', 'PaymentSystem', 'Channel', 'CardNumber', 'Action'];
  transactionColumns = ['TransactionId', 'CreationDate', 'Website', 'OrderId', 'PaymentMethod', 'OperType', 'CardNumber', 'Amount', 'Currency', 'Status', 'Action'];
  routeColumns: string[] = ['Id', 'Priority', 'Name', 'Website', 'Currency', 'PaymentMethod', 'Action'];
  ruleColumns = ['Priority', 'Name', 'TerminalAccessId', 'Rules'];
  checkoutColumns = ['Name', 'Website', 'PaymentMethods', 'Action'];

  dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
  expandedMerchant: Merchant | null;


  autoScroll: boolean;

  paginator: MatPaginator;
  methodPaginator: MatPaginator;
  routePaginator: MatPaginator;
  checkoutPaginator: MatPaginator;
  permissionRolesPaginator: MatPaginator;
  paginatorPageIndex = 0;
  methodPaginatorPageIndex = 0;
  pageSize: number;
  methodPageSize: number;
  routePageSize: number;
  checkoutPageSize: number;
  permissionRolesPageSize: number;

  message: string;
  FilterBy = 'Id';

  RoutesCard: boolean;
  files: any;

  PaymentRoutes: PaymentRoute[] = [];

  Currencies: Currency[] = [];
  PaymentSystems: Type[] = [];
  Websites: Auth[] = [];
  Countries: Country[] = [];

  PaymentMethods: {
    Id: number;
    Name: string;
    Directions: string[];
    Logo: string;
  }[];
  TerminalAccesses: {
    Id: number;
    Name: string;
    Provider?: string;
    Enabled: boolean;
    IsActive: boolean;
  }[];
  Gates: {
    Id: number;
    Name: string;
    Terminals: {
      Id: number;
      Name: string;
      Enabled: boolean;
    }[];
  }[];
  Directions: string[];
  Places: string[];
  OperTypes: string[];
  States: string[];

  CheckoutData;

  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];

  TransactionsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });
  TransactionsFilter: FormGroup = this.formBuilder.group({
    Direction: ['IN', Validators.required],
    Count: ['10', Validators.required],
    DataBase: ['BackPay', Validators.required],
    MaskCard: [null],
    GateTransactionId: [null],
    TransactionId: [null],
    Amount: [null],
    Currency: [null],
    OperationType: [null],
    State: [null],
    Website: ['All']
  });
  PaymentRoutesFilter: FormGroup = this.formBuilder.group({
    MercIdList: [[]],
    Country: [null],
    Currency: [null],
    PaymentSystem: [null],
    Website: [null]
  });
  @ViewChild(MatMenuTrigger, {static: false}) matMenuTrigger: MatMenuTrigger;
  @ViewChild(MatSort) sort: MatSort;

  constructor(private formBuilder: FormBuilder, public dialog: MatDialog, public app: AppService, public admin: AdminAreaService, private references: ReferencesService,
              private auth: AuthAdapterService, public authAdapter: AuthAdapterService, private ws: WebSocketService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'merchants';
    this.app.getStorage('MerchantPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('MethodPageSize').then(result => {
      this.methodPageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('RoutePageSize').then(result => {
      this.routePageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('CheckoutPageSize').then(result => {
      this.checkoutPageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('PermissionRolesPageSize').then(result => {
      this.permissionRolesPageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('RouteCardView').then(result => {
      this.RoutesCard = result === 'true';
    });
    this.app.getStorage('MerchantAuthScroll').then(result => {
      this.autoScroll = result === 'true';
    });
    this.RightClickListen = (e) => {
      e.preventDefault();
    };
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('MerchantPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  @ViewChild('methodPaginator', {static: false}) set MethodPaginator(paginator: MatPaginator) {
    this.methodPaginator = paginator;
    if (this.methodPaginator) {
      this.methodPageSize = this.methodPaginator.pageSize;
      this.app.setStorage('MethodPageSize', this.methodPaginator.pageSize);
      if (this.methodPaginator.pageIndex > 0) {
        this.methodPaginatorPageIndex = this.methodPaginator.pageIndex;
      }
    }
  }

  @ViewChild('routePaginator', {static: false}) set RoutePaginator(paginator: MatPaginator) {
    this.routePaginator = paginator;
    if (this.routePaginator) {
      this.routePageSize = this.routePaginator.pageSize;
      this.app.setStorage('RoutePageSize', this.routePaginator.pageSize);
    }
  }

  @ViewChild('checkoutPaginator', {static: false}) set CheckoutPaginator(paginator: MatPaginator) {
    this.checkoutPaginator = paginator;
    if (this.checkoutPaginator) {
      this.checkoutPageSize = this.checkoutPaginator.pageSize;
      this.app.setStorage('CheckoutPageSize', this.checkoutPaginator.pageSize);
    }
  }

  @ViewChild('permissionRolesPaginator', {static: false}) set PermissionRolesPaginator(paginator: MatPaginator) {
    this.permissionRolesPaginator = paginator;
    if (this.permissionRolesPaginator) {
      this.permissionRolesPageSize = this.permissionRolesPaginator.pageSize;
      this.app.setStorage('PermissionRolesPageSize', this.permissionRolesPaginator.pageSize);
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/gateway/merchants');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchants();
        this.references.getCurrencies().then(result => {
          this.Currencies = result;
        });
        this.eventsListener();
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.message = 'Getting Merchants...';
    this.admin.MerchantDetail = null;
    this.admin.UserDetail = null;
    this.admin.getMerchants()
      .then(merchants => {
        merchants.forEach(merchant => {
          merchant.Created = new Date(merchant.Created).toLocaleString('RU');
          merchant.Updated = new Date(merchant.Updated).toLocaleString('RU');
          // merchant.AgreementDate = new Date(merchant.AgreementDate).toLocaleString('RU');
          merchant.UnreadMessage = 0;
          merchant.TicketSource = new MatTableDataSource<Ticket>([]);
          merchant.WebsiteSource = new MatTableDataSource<Auth>([]);
          merchant.OperatorSource = new MatTableDataSource<Operator>([]);
          merchant.TransactionSource = new MatTableDataSource<Transaction>([]);
          merchant.LimitsSource = new MatTableDataSource<Indicator>([]);
          merchant.ProviderSource = new MatTableDataSource<Provider>([]);
        });
        this.MERCHANTS = merchants;
        this.MERCHANTS.sort((a, b) => {
          if (a.Id > b.Id) {
            return -1;
          }
          if (a.Id < b.Id) {
            return 1;
          }
        });
        this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
        this.message = 'Getting Tickets...';
        this.admin.getAllTickets()
          .then(tickets => {
            merchants.forEach(merchant => {
              const merchantTickets: Ticket[] = [];
              tickets.forEach(ticket => {
                if (ticket.MercId === merchant.Id) {
                  merchant.UnreadMessage += ticket.UnreadedCount;
                  merchantTickets.push(ticket);
                }
              });
              merchantTickets.sort((a, b) => {
                if (a.Id > b.Id) {
                  return -1;
                } else {
                  return 1;
                }
              });
              merchant.TicketSource = new MatTableDataSource<Ticket>(merchantTickets);
            });
            this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
            this.message = null;
          })
          .catch(reject => {
            this.message = reject;
          });
      })
      .catch(reject => {
        this.message = reject;
      });
  }

  getMerchantDetail(merchant: Merchant) {
    this.admin.getMerchantDetail(merchant.Id).then(result => {
      result.Children[0].Children.forEach(website => {
        website.Created = new Date(website.Created).toLocaleString('RU');
        website.Updated = new Date(website.Updated).toLocaleString('RU');
        website.MethodSource = new MatTableDataSource<AuthMethod>([]);
        website.MethodSource.paginator = this.methodPaginator;
        delete website.Children;
        delete website.Entity;
      });
      result.Children[0].Children.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return -1;
        }
        if (a.AuthId < b.AuthId) {
          return 1;
        }
      });
      merchant.WebsiteSource = new MatTableDataSource<Auth>(result.Children[0].Children);
      result.Children[1].Children.forEach(operator => {
        operator.Created = new Date(operator.Created).toLocaleString('RU');
        operator.Updated = new Date(operator.Updated).toLocaleString('RU');
      });
      result.Children[1].Children.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return -1;
        }
        if (a.AuthId < b.AuthId) {
          return 1;
        }
      });
      merchant.OperatorSource = new MatTableDataSource<Operator>(result.Children[1].Children);
      result.Children[2].Children.forEach(indicator => {
        indicator.Limit.InitDate = new Date(indicator.Limit.InitDate).toLocaleString('RU');
        indicator.Limit.PeriodStart = new Date(indicator.Limit.PeriodStart).toLocaleString('RU');
        indicator.Limit.PeriodEnd = new Date(indicator.Limit.PeriodEnd).toLocaleString('RU');
        indicator.Limit.CurrentAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.CurrentAmount);
        indicator.Limit.LimitAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.LimitAmount);
        indicator.Limit.MaxAmount = indicator.Limit.MaxAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MaxAmount) : null;
        indicator.Limit.MinAmount = indicator.Limit.MinAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MinAmount) : null;
      });
      result.Children[2].Children.sort((a, b) => {
        if (a.Id > b.Id) {
          return -1;
        }
        if (a.Id < b.Id) {
          return 1;
        }
      });
      merchant.LimitsSource = new MatTableDataSource<Indicator>(result.Children[2].Children);
      merchant.TransactionSource = new MatTableDataSource<Transaction>([]);
      merchant.ProviderSource = new MatTableDataSource<Provider>([]);
      merchant.RouteSource = new MatTableDataSource<PaymentRoute>([]);
      merchant.CheckoutSource = new MatTableDataSource<CheckoutPage>([]);
      delete result.Children;
      delete result.Entity;
    });
  }

  getTerminalAccess(merchant: Merchant) {
    this.admin.getTerminalAccessRelatedData(merchant.Id).then(data => {
      const dialog = this.app.dialogue('TerminalAccess', 'engineering',
        'Terminals', 'Merchant ID: ' + merchant.Id, null, {
          edit: false,
          width: '60%',
          disableClose: false,
          Submit: 'Close',
          MerchantId: merchant.Id
        });
      dialog.afterOpened().subscribe(() => {
        let availableTerminals: Terminal[] = [];
        Object.assign(availableTerminals, data.Terminals);
        data.TerminalAccesses.forEach(access => {
          availableTerminals.forEach((terminal, i) => {
            if (terminal.Id === access.TerminalId) {
              access['OriginalEnabled'] = terminal.Enabled;
              access['Gate'] = terminal.Gate;
              access['Currency'] = terminal.Currency;
              availableTerminals.splice(i, 1);
            }
          });
        });
        dialog.componentInstance.AllTerminals = data.Terminals;
        dialog.componentInstance.AvailableTerminals = availableTerminals;
        dialog.componentInstance.TerminalsAccess = data.TerminalAccesses;
        dialog.componentInstance.AccountsAccess = data.AccountsAccess;
        dialog.componentInstance.Frauds = data.ScanFrauds;
        dialog.componentInstance.GateTypes = data.GateTypes;
        dialog.componentInstance.DaysReserve = data.DaysReserve;
      });
    });
  }

  getRoles(auth: Auth) {
    this.auth.getRoles().then(allRoles => {
      allRoles.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return 1;
        }
        if (a.RoleId < b.RoleId) {
          return -1;
        }
      });
      this.auth.getAuthIdRoles(auth.AuthId).then(activeRoles => {
        activeRoles.sort((a, b) => {
          if (a.RoleId > b.RoleId) {
            return 1;
          }
          if (a.RoleId < b.RoleId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityRoles', 'rule_folder',
          'Roles', 'Merchant ID: ' + auth.MercId + ' Auth ID: ' + auth.AuthId, null, {
            edit: false,
            width: '60%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: auth.AuthId,
            MerchantId: auth.MercId
          });
        dialog.afterOpened().subscribe(() => {
          let availableRoles = [];
          Object.assign(availableRoles, allRoles);
          activeRoles.forEach(active => {
            availableRoles.forEach((role, i) => {
              if (role.RoleId === active.RoleId) {
                active['OriginalEnabled'] = role.Enabled;
                availableRoles.splice(i, 1);
              }
            });
          });
          availableRoles.sort((a, b) => {
            if (a.RoleId > b.RoleId) {
              return 1;
            }
            if (a.RoleId < b.RoleId) {
              return -1;
            }
          });
          dialog.componentInstance.AllRoles = allRoles;
          dialog.componentInstance.AvailableRoles = availableRoles;
          dialog.componentInstance.ActiveRoles = activeRoles;
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    });
  }

  getPermissions(auth: Auth) {
    this.auth.getPermissions().then(allPermissions => {
      allPermissions.sort((a, b) => {
        if (a.PermissionId > b.PermissionId) {
          return 1;
        }
        if (a.PermissionId < b.PermissionId) {
          return -1;
        }
      });
      this.auth.getAuthIdPermissions(auth.AuthId).then(activePermissions => {
        activePermissions.sort((a, b) => {
          if (a.PermissionId > b.PermissionId) {
            return 1;
          }
          if (a.PermissionId < b.PermissionId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityPermissions', 'admin_panel_settings',
          'Permissions', 'Merchant ID: ' + auth.MercId + ' Auth ID: ' + auth.AuthId, null, {
            edit: false,
            width: '60%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: auth.AuthId,
            MerchantId: auth.MercId
          });
        dialog.afterOpened().subscribe(() => {
          let availablePermissions = [];
          Object.assign(availablePermissions, allPermissions);
          activePermissions.forEach(active => {
            availablePermissions.forEach((permission, i) => {
              if (permission.PermissionId === active.PermissionId) {
                active['OriginalEnabled'] = permission.Enabled;
                availablePermissions.splice(i, 1);
              }
            });
          });
          availablePermissions.sort((a, b) => {
            if (a.PermissionId > b.PermissionId) {
              return 1;
            }
            if (a.PermissionId < b.PermissionId) {
              return -1;
            }
          });
          dialog.componentInstance.AllPermissions = allPermissions;
          dialog.componentInstance.AvailablePermissions = availablePermissions;
          dialog.componentInstance.ActivePermissions = activePermissions;
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    });
  }

  addMerchant() {
    const dialog = this.app.dialogue('Merchant', 'add_box',
      'Create Merchant', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewMerchant = {
          ...dialog.componentInstance.Merchant.value,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value.toJSON(),
        } as Merchant;
        this.admin.createMerchant(NewMerchant).then(() => {
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  addWebsite(merchant: Merchant) {
    const dialog = this.app.dialogue('User', 'api',
      'Create Website', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('MercId').setValue(merchant.Id);
      dialog.componentInstance.User.get('MercId').disable();
      dialog.componentInstance.User.get('Name').setValue('Website_' + (merchant.WebsiteSource.data.length + 1));
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewUser = {
          Name: dialog.componentInstance.User.get('Name').value,
          ClientPublicKey: dialog.componentInstance.User.get('PublicKey').value,
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value.trim() !== '' ? dialog.componentInstance.User.get('FailedUrl').value.trim() : null,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value.trim() !== '' ? dialog.componentInstance.User.get('SuccessUrl').value.trim() : null,
          MercId: dialog.componentInstance.User.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
        } as Auth;
        this.admin.addAuth(NewUser).then(resolve => {
          const dialog = this.app.dialogue('InputRequestTow', 'api',
            'API Access for ' + resolve.Website.Name + ', Merchant ' + merchant.Id, 'These are your API access credentials.',
            'Do not close this window until you save your credentials.\n' + 'Toolzo provides these credentials only once.',
            {
              width: '40%',
              InputOne: 'ID',
              InputTow: resolve.ApiUser.Pwd ? 'API KEY' : 'SERVER PUBLIC KEY',
              CopyInputs: true,
              Website: resolve.Website.Name,
              Submit: 'Submit'
            });
          dialog.afterOpened().subscribe(() => {
            dialog.componentInstance.InputRequestTow.get('InputOne').setValue(resolve.ApiUser.ApiKeyId);
            dialog.componentInstance.InputRequestTow.get('InputTow').setValue(resolve.ApiUser.Pwd ? resolve.ApiUser.Pwd : resolve.ApiUser.ServerPublicKey);
          });
          this.app.say('accent', 'Configure and activate new api access.', 100, null, null, 'OK');
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  addMethod(website: Auth) {
    this.admin.getAuthMethodRelatedData(website.AuthId).then(result => {
      if (result.length > 0) {
        const dialog = this.app.dialogue('Templates', 'add_circle',
          'Add Auth Methods', null, null, {
            width: '40%',
            Theme: 'accent',
            Submit: 'Add'
          });
        dialog.componentInstance.FormGroup = this.app.formBuilder.group({
          PermissionIds: [null, Validators.required]
        });
        dialog.componentInstance.FormFields = [
          [
            {
              type: 'select',
              multiple: true,
              label: 'Auth Methods',
              control: 'PermissionIds',
              options: result,
              prop: 'PermissionId',
              propName: 'Method',
              tooltip: 'ApiUrl'
            },
          ],
        ];
        dialog.afterClosed()
          .subscribe(() => {
            if (dialog.componentInstance.Submit) {
              const AuthMethods = {
                AuthId: website.AuthId,
                ...dialog.componentInstance.FormGroup.value
              };
              this.admin.addAuthMethod(AuthMethods).then(result => {
                if (this.expandedMerchant.expandedWebsite) {
                  this.getAuthMethods(website.AuthId);
                }
              });
            }
          });
      } else {
        this.app.say('accent', 'All Auth Methods already added');
      }
    });
  }

  addOperator(merchant: Merchant) {
    const dialog = this.app.dialogue('Operator', 'support_agent',
      'Create Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('MercId').setValue(merchant.Id);
      dialog.componentInstance.Operator.get('MercId').disable();
      dialog.componentInstance.Operator.get('Name').setValue('Operator_' + (merchant.OperatorSource.data.length + 1));
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewOperator = {
          Name: dialog.componentInstance.Operator.get('Name').value,
          Surname: dialog.componentInstance.Operator.get('Surname').value,
          Email: dialog.componentInstance.Operator.get('Email').value,
          Phone: dialog.componentInstance.Operator.get('Phone').value,
          MercId: dialog.componentInstance.Operator.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
        } as Operator;
        this.admin.createOperator(NewOperator)
          .then(result => {
            result.Operator.Created = new Date(result.Operator.Created).toLocaleString('RU');
            result.Operator.Updated = new Date(result.Operator.Updated).toLocaleString('RU');
            const oldOperators = merchant.OperatorSource.data;
            merchant.OperatorSource = new MatTableDataSource<Operator>([...[result.Operator], ...oldOperators]);
          })
          .catch(() => {
          });
      }
    });
  }

  addLimit(merchant: Merchant) {
    this.references.getGateType().then(allGate => {
      this.admin.getSettingRelatedData(merchant.Id).then(relatedData => {
        const dialog = this.app.dialogue('Limit', 'production_quantity_limits',
          'Create Limit', null, null, {
            edit: false,
            width: '40%',
            Submit: 'Create'
          });
        dialog.afterOpened().subscribe(() => {
          dialog.componentInstance.Limit.get('MercId').setValue(merchant.Id);
          dialog.componentInstance.Limit.get('MercId').disable();
          dialog.componentInstance.PaymentsSystems = relatedData.PaymentSystems;
          dialog.componentInstance.OperationTypes = relatedData.OperationTypes;
          dialog.componentInstance.TerminalsAccess = relatedData.TerminalAccesses;
          dialog.componentInstance.Currencies = relatedData.Currency;
          dialog.componentInstance.GateTypes = allGate;

        });
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const Indicator = {
              MercId: dialog.componentInstance.Limit.get('MercId').value,
              Terminal: dialog.componentInstance.Limit.get('Terminal').value ? dialog.componentInstance.Limit.get('Terminal').value : null,
              Gate: dialog.componentInstance.Limit.get('Gate').value ? dialog.componentInstance.Limit.get('Gate').value : null,
              OperType: dialog.componentInstance.Limit.get('OperType').value ? dialog.componentInstance.Limit.get('OperType').value : null,
              Currency: dialog.componentInstance.Limit.get('Currency').value ? dialog.componentInstance.Limit.get('Currency').value : null,
              PaymentSystem: dialog.componentInstance.Limit.get('PaymentSystem').value ? dialog.componentInstance.Limit.get('PaymentSystem').value : null,
              CardNumber: dialog.componentInstance.Limit.get('CardNumber').value ? dialog.componentInstance.Limit.get('CardNumber').value : null,
            } as Indicator;
            const Limit = {
              Type: dialog.componentInstance.Limit.get('Type').value,
              Days: dialog.componentInstance.Limit.get('Type').value === 'DayCount' ? dialog.componentInstance.Limit.get('Days').value : null,
              InitDate: dialog.componentInstance.Limit.get('InitDate').value.toJSON(),
              MinAmount: dialog.componentInstance.Limit.get('MinAmount').value,
              MaxAmount: dialog.componentInstance.Limit.get('MaxAmount').value,
              LimitAmount: dialog.componentInstance.Limit.get('LimitAmount').value,
            } as Limit;
            this.admin.createLimit(Indicator, Limit)
              .then(result => {
                result.Limit.InitDate = new Date(result.Limit.InitDate).toLocaleString('RU');
                result.Limit.MaxAmount = this.app.AmountFormatter(result.Currency).format(result.Limit.MaxAmount);
                result.Limit.MinAmount = this.app.AmountFormatter(result.Currency).format(result.Limit.MinAmount);
                result.Limit.LimitAmount = this.app.AmountFormatter(result.Currency).format(result.Limit.LimitAmount);
                const oldLimits = merchant.LimitsSource.data;
                merchant.LimitsSource = new MatTableDataSource<Indicator>([...oldLimits, ...[result]]);
              })
              .catch(() => {

              });
          }
        });
      });
    });
  }

  updateMerchant(merchant: Merchant) {
    const dialog = this.app.dialogue('Merchant', 'edit_note',
      'Edit Merchant', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Merchant.get('Name').setValue(merchant.Name);
      dialog.componentInstance.Merchant.get('Company').setValue(merchant.Company);
      dialog.componentInstance.Merchant.get('CompanyEng').setValue(merchant.CompanyEng);
      dialog.componentInstance.Merchant.get('AgreementNumber').setValue(merchant.AgreementNumber);
      dialog.componentInstance.Merchant.get('AgreementDate').setValue(new Date(merchant.AgreementDate));
      dialog.componentInstance.Merchant.get('INN').setValue(merchant.INN);
      dialog.componentInstance.Merchant.get('OKPP').setValue(merchant.OKPP);
      dialog.componentInstance.Merchant.get('OGRN').setValue(merchant.OGRN);
      dialog.componentInstance.Merchant.get('License').setValue(merchant.License);
      dialog.componentInstance.Merchant.get('DirectorName').setValue(merchant.DirectorName);
      dialog.componentInstance.Merchant.get('DirectorSurname').setValue(merchant.DirectorSurname);
      dialog.componentInstance.Merchant.get('Domain').setValue(merchant.Domain);
      dialog.componentInstance.Merchant.get('Phone').setValue(merchant.Phone);
      dialog.componentInstance.Merchant.get('Email').setValue(merchant.Email);
      dialog.componentInstance.Merchant.get('EmailForReporting').setValue(merchant.EmailForReporting);
      dialog.componentInstance.Merchant.get('IgnoreBalancesControl').setValue(merchant.IgnoreBalancesControl);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateMerchant = {
          ...dialog.componentInstance.Merchant.value,
          Id: merchant.Id,
          AdminId: merchant.AdminId,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value.toJSON()
        } as Merchant;
        this.admin.updateMerchant(updateMerchant).then(() => {
          Object.assign(merchant, updateMerchant);
        }).catch(() => {
        });
      }
    });
  }

  updateWebsite(website: Auth) {
    const dialog = this.app.dialogue('User', 'edit_note',
      'Edit Website', null, null, {
        edit: true,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('Name').setValue(website.Name);
      dialog.componentInstance.User.get('FailedUrl').setValue(website.FailedUrl !== null ? website.FailedUrl : '');
      dialog.componentInstance.User.get('SuccessUrl').setValue(website.SuccessUrl !== null ? website.SuccessUrl : '');
      dialog.componentInstance.User.get('AuthId').setValue(website.AuthId);
      dialog.componentInstance.User.get('AuthId').disable();
      dialog.componentInstance.User.get('MercId').setValue(website.MercId);
      dialog.componentInstance.User.get('MercId').disable();
      dialog.componentInstance.AdditionalData = JSON.stringify(website.AdditionalData ? website.AdditionalData : {}, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateUser = {
          AuthId: website.AuthId,
          Name: dialog.componentInstance.User.get('Name').value,
          MercId: dialog.componentInstance.User.get('MercId').value,
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value.trim() !== '' ? dialog.componentInstance.User.get('FailedUrl').value.trim() : null,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value.trim() !== '' ? dialog.componentInstance.User.get('SuccessUrl').value.trim() : null,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData),
        } as Auth;
        this.admin.updateAuth(updateUser).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString('RU');
          resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
          // resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          Object.assign(website, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateOperator(operator: Operator) {
    const dialog = this.app.dialogue('Operator', 'edit_note',
      'Edit Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('Name').setValue(operator.Name);
      dialog.componentInstance.Operator.get('Surname').setValue(operator.Surname);
      dialog.componentInstance.Operator.get('Phone').setValue(operator.Phone);
      dialog.componentInstance.Operator.get('Email').setValue(operator.Email);
      dialog.componentInstance.Operator.get('Email').disable();
      dialog.componentInstance.Operator.get('AuthId').setValue(operator.AuthId);
      dialog.componentInstance.Operator.get('AuthId').disable();
      dialog.componentInstance.Operator.get('MercId').setValue(operator.MercId);
      dialog.componentInstance.Operator.get('MercId').disable();
      dialog.componentInstance.AdditionalData = JSON.stringify(operator.AdditionalData ? operator.AdditionalData : {}, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateOperator = {
          AuthId: operator.AuthId,
          Name: dialog.componentInstance.Operator.get('Name').value,
          Phone: dialog.componentInstance.Operator.get('Phone').value,
          Email: dialog.componentInstance.Operator.get('Email').value,
          Surname: dialog.componentInstance.Operator.get('Surname').value,
          MercId: dialog.componentInstance.Operator.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData),
        } as Operator;
        this.admin.updateOperator(updateOperator).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString('RU');
          resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
          // resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          Object.assign(operator, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  merchantChangeActivity(merchant: Merchant) {
    const enabled = merchant.Enabled;
    this.admin.merchantChangeActivity(merchant.Id).then(resolve => {
      merchant.Enabled = resolve.Enabled;
      merchant.WebsiteSource.data.forEach(item => {
        if (!resolve.Enabled) {
          item.Enabled = false;
        }
      });
      merchant.OperatorSource.data.forEach(item => {
        item.Enabled = resolve.Enabled && item.AuthId === merchant.AdminId;
      });
    }).catch(reject => {
      merchant.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  websiteChangeActivity(website: Auth) {
    const enabled = website.Enabled;
    this.admin.authChangeActivity(website.AuthId).then(resolve => {
      website.Enabled = resolve.Enabled;
    }).catch(reject => {
      website.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  permissionRolesChangeMassActivity(PermissionRoles: PermissionRole[], MercId: number, enabled: boolean) {
    const PermissionRolesEnable = PermissionRoles;
    this.admin.permissionRoleChangeActivity(PermissionRoles.map(item => ({
      name: item.name,
      value: enabled
    })), MercId).then(resolve => {
      PermissionRoles.forEach(item => item.value = resolve.find(res => res.name === item.name).value);
    }).catch(reject => {
      PermissionRoles.forEach(item => item.value = PermissionRolesEnable.find(res => res.name === item.name).value);
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  methodMassChangeActivity(methods: AuthMethod[], enabled: boolean) {
    let i = 0;
    methods.forEach((item) => {
      if (item.Enabled === enabled) {
        i++;
        setTimeout(() => {
          this.methodChangeActivity(item);
        }, i * 100);
      }
    });
  }

  methodChangeActivity(method: AuthMethod) {
    const enabled = method.Enabled;
    this.admin.methodChangeActivity(method.Id).then(resolve => {
      method.Enabled = resolve.Enabled;
    }).catch(reject => {
      method.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  permissionRolesChangeActivity(PermissionRoles: PermissionRole[], MercId: number) {
    const allPermissionRoles = this.expandedMerchant.PermissionRolesSource.data;
    this.admin.permissionRoleChangeActivity(allPermissionRoles.map(item => item.name === PermissionRoles[0].name ? PermissionRoles[0] : item), MercId).then(resolve => {
      PermissionRoles.forEach(item => item.value = resolve.find(res => res.name === item.name).value);
    }).catch(reject => {
      PermissionRoles.forEach(item => item.value = allPermissionRoles.find(res => res.name === item.name).value);
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  limitChangeActivity(limit: Indicator) {
    const enabled = limit.Enabled;
    this.admin.limitChangeActivity(limit.Id).then(resolve => {
      limit.Enabled = resolve.Enabled;
    }).catch(() => {
      limit.Enabled = enabled;
    });
  }

  operatorChangeActivity(Operator: Operator) {
    const enabled = Operator.Enabled;
    this.admin.operatorChangeActivity(Operator.AuthId).then(resolve => {
      Operator.Enabled = resolve.Enabled;
    }).catch(reject => {
      Operator.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  operatorResetPassword(operator: Operator) {
    const dialog = this.app.dialogue('SubmitWarn', 'password',
      'Reset password to Operator ' + operator.AuthId + ' (' + operator.Name + (operator.Surname ? ' ' + operator.Surname : '') + ') ?', null, null, {Submit: 'Reset password'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.resetOperatorPassword(operator.AuthId).then(result => {
          this.app.say('accent', 'Password reset ' + result);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  operatorDisableTowFactor(operator: Operator) {
    const dialog = this.app.dialogue('SubmitWarn', 'no_encryption',
      'Disable two-factor authentication for ' + operator.AuthId + ' (' + operator.Name + (operator.Surname ? ' ' + operator.Surname : '') + ') ?', null, null, {Submit: 'Disable'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.disableOperator2FA(operator.AuthId).then(result => {
          this.app.say('accent', 'Two-factor authentication disable ' + result);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  deleteLimit(merchant: Merchant, indicator: Indicator) {
    // TODO: Alert Request dialog
    this.admin.deleteLimit(indicator.MercId, indicator.Id)
      .then(() => {
        merchant.LimitsSource.data.forEach((item, i) => {
          if (item.Id === indicator.Id) {
            merchant.LimitsSource.data.splice(i, 1);
            merchant.LimitsSource = new MatTableDataSource<Indicator>(merchant.LimitsSource.data);
          }
        });
      })
      .catch(() => {
      });
  }

  expandMerchant(merchant: Merchant | null) {
    if (this.expandedMerchant && this.expandedMerchant !== merchant) {
      this.expandedMerchant.expandedTicket = null;
      this.expandedMerchant.expandedWebsite = null;
      this.expandedMerchant.expandedTransaction = null;
    }
    this.expandedMerchant = merchant;
    if (this.autoScroll && merchant) {
      setTimeout(() => {
        this.app.scrollTo(document.getElementById(merchant.Id.toString()), 'element', true);
      }, 300);
    }
    if (merchant) {
      this.getMerchantDetail(merchant);
    }
  }

  expandWebsite(website: Auth | null) {
    this.expandedMerchant.expandedWebsite = website;
    if (website) {
      this.admin.getAuthMethods(website.AuthId).then(result => {
        result.sort((a, b) => {
          if (a.Id > b.Id) {
            return -1;
          }
          if (a.Id < b.Id) {
            return 1;
          }
        });
        this.expandedMerchant.expandedWebsite.MethodSource = new MatTableDataSource<AuthMethod>(result);
        setTimeout(() => {
          if (this.methodPaginator) {
            this.methodPageSize = this.methodPaginator.pageSize;
            this.app.setStorage('MethodPageSize', this.methodPaginator.pageSize);
          }
          this.expandedMerchant.expandedWebsite.MethodSource.paginator = this.methodPaginator;
        }, 100);
      });
    }
  }


  getAuthMethods(authId: number) {
    this.admin.getAuthMethods(authId).then(result => {
      result.sort((a, b) => {
        if (a.Id > b.Id) {
          return -1;
        }
        if (a.Id < b.Id) {
          return 1;
        }
      });
      this.expandedMerchant.expandedWebsite.MethodSource = new MatTableDataSource<AuthMethod>(result);
      setTimeout(() => {
        if (this.methodPaginator) {
          this.methodPageSize = this.methodPaginator.pageSize;
          this.app.setStorage('MethodPageSize', this.methodPaginator.pageSize);
        }
        this.expandedMerchant.expandedWebsite.MethodSource.paginator = this.methodPaginator;
      }, 100);
    });
  }


  expandTransaction(transactions: Transaction | null) {
    this.expandedMerchant.expandedTransaction = transactions;
    if (this.expandedMerchant.expandedTransaction) {
      this.expandedMerchant.expandedTransaction.Details = null;
      this.admin.GetOrderDetails(transactions.TransactionId, transactions.Place).then(result => {
        result.Details.forEach(item => {
          switch (item.Type) {
            case 'date' : {
              item.Value = new Date(item.Value).toLocaleString('RU');
              break;
            }
            case 'amount' : {
              item.Value = (item.Value / Math.pow(10, transactions.Amount.MinorUnits));
              break;
            }
            default : {
              break;
            }
          }
        });
        transactions.Details = result.Details;
      }).catch(() => {
        transactions.Details = [];
      });
    }
  }

  // region Tickets

  eventsListener(): void {
    this.eventSub = this.ws.events.subscribe(event => {
      const {Payload: {Type}} = event;
      switch (Type) {
        case EventTypes.NewTicketQuestionEvent : {
          const NewTicketMessage = event.Payload.Payload.TicketMessage as TicketMessage;
          if (this.expandedMerchant && this.expandedMerchant.expandedTicket && this.expandedMerchant.expandedTicket.Id === NewTicketMessage.TicketId) {
            this.getTicketMessages(this.expandedMerchant, this.expandedMerchant.expandedTicket);
            this.expandedMerchant.UnreadMessage += 1;
            this.expandedMerchant.expandedTicket.UnreadedCount += 1;
          } else {
            this.dataSource.data.forEach(merchant => {
              merchant.TicketSource.data.forEach(ticket => {
                if (ticket.Id === NewTicketMessage.TicketId) {
                  merchant.UnreadMessage += 1;
                  ticket.UnreadedCount += 1;
                  this.app.say('accent', 'Received a new message from the merchant ' + merchant.Id, 10, 'bottom', 'right');
                }
              });
            });
          }
          break;
        }
        case EventTypes.NewTicketAnswerEvent : {
          const NewTicketMessage = event.Payload.Payload.TicketMessage as TicketMessage;
          if (this.expandedMerchant && this.expandedMerchant.expandedTicket
            && this.expandedMerchant.expandedTicket.Id === NewTicketMessage.TicketId) {
            setTimeout(() => {
              this.getTicketMessages(this.expandedMerchant, this.expandedMerchant.expandedTicket);
            }, 500);
          }
          break;
        }
        case EventTypes.NewTicketEvent : {
          const NewTicket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === NewTicket.MercId) {
              NewTicket.UnreadedCount = 0;
              NewTicket.Created = new Date(NewTicket.Created).toLocaleString('RU');
              NewTicket.AdditionalData = NewTicket.AdditionalData ? JSON.stringify(NewTicket.AdditionalData, null, 2) : null;
              const tickets = [...merchant.TicketSource.data, ...[NewTicket]];
              tickets.sort((a, b) => {
                if (a.Id > b.Id) {
                  return -1;
                } else {
                  return 1;
                }
              });
              merchant.TicketSource = new MatTableDataSource<Ticket>(tickets);
              this.app.say('accent', 'Received a new appeal from the merchant ' + NewTicket.MercId, 10, 'bottom', 'right');
            }
          });
          break;
        }
        case EventTypes.InProcessTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === ticket.MercId) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              merchant.TicketSource.data.forEach(item => {
                if (item.Id === ticket.Id) {
                  Object.assign(item, ticket);
                }
              });
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' get to work ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.WaitTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === ticket.MercId) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              merchant.TicketSource.data.forEach(item => {
                if (item.Id === ticket.Id) {
                  Object.assign(item, ticket);
                }
              });
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set to wait ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.CompletedTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === ticket.MercId) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              merchant.TicketSource.data.forEach(item => {
                if (item.Id === ticket.Id) {
                  Object.assign(item, ticket);
                }
              });
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set completed ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.CanceledTicketEvent : {
          const ticket = event.Payload.Payload.Ticket as Ticket;
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === ticket.MercId) {
              ticket.Updated = ticket.Updated ? new Date(ticket.Updated).toLocaleString('RU') : null;
              ticket.AdditionalData = ticket.AdditionalData ? JSON.stringify(ticket.AdditionalData, null, 2) : null;
              merchant.TicketSource.data.forEach(item => {
                if (item.Id === ticket.Id) {
                  Object.assign(item, ticket);
                }
              });
              if (this.app.AuthId !== event.Payload.Payload.AuthId) {
                this.app.say('accent', event.Payload.Payload.Name + ' set canceled ticket ' + ticket.Id, 10, 'bottom', 'right');
              }
            }
          });
          break;
        }
        case EventTypes.DeleteTicketMessageEvent : {
          // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
          break;
        }
        case EventTypes.NewMerchantEvent : {
          const merchant = event.Payload.Payload.Merchant as Merchant;
          const operator = event.Payload.Payload.Operator as Operator;
          merchant.Created = new Date(merchant.Created).toLocaleString('RU');
          merchant.Updated = new Date(merchant.Updated).toLocaleString('RU');
          // merchant.AgreementDate = new Date(merchant.AgreementDate).toLocaleString('RU');
          merchant.TicketSource = new MatTableDataSource<Ticket>([]);
          merchant.WebsiteSource = new MatTableDataSource<Auth>([]);
          operator.Updated = new Date(operator.Updated).toLocaleString('RU');
          merchant.OperatorSource = new MatTableDataSource<Operator>([operator]);
          this.MERCHANTS.push(merchant);
          this.MERCHANTS.sort((a, b) => {
            if (a.Id > b.Id) {
              return -1;
            }
            if (a.Id < b.Id) {
              return 1;
            }
          });
          this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
          this.app.say('accent', 'Created new Merchant ' + merchant.Id, 10, 'bottom', 'right');
          break;
        }
        case EventTypes.NewOperatorEvent : {
          const operator = event.Payload.Payload.Operator as Operator;
          operator.Created = new Date(operator.Created).toLocaleString('RU');
          operator.Updated = new Date(operator.Updated).toLocaleString('RU');
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === operator.MercId) {
              const oldOperators = merchant.OperatorSource.data;
              merchant.OperatorSource = new MatTableDataSource<Operator>([...oldOperators, ...[operator]]);
              this.app.say('accent', 'Created a new Operator ' + operator.AuthId + ' for the merchant ' + merchant.Id, 10, 'bottom', 'right');
            }
          });
          break;
        }
        case EventTypes.NewWebsiteEvent : {
          const website = event.Payload.Payload.Website as Auth;
          website.Created = new Date(website.Created).toLocaleString('RU');
          website.Updated = new Date(website.Updated).toLocaleString('RU');
          website.MethodSource = new MatTableDataSource<AuthMethod>([]);
          this.dataSource.data.forEach(merchant => {
            if (merchant.Id === website.MercId) {
              const oldWebsites = merchant.WebsiteSource.data;
              merchant.WebsiteSource = new MatTableDataSource<Auth>([...oldWebsites, ...[website]]);
              this.app.say('accent', 'Created a new Website ' + website.AuthId + ' for the merchant ' + merchant.Id, 10, 'bottom', 'right');
            }
          });
          break;
        }
        default : {
          break;
        }
      }
    });
  }

  getTicketMessages(merchant: Merchant, ticket?: Ticket): void {
    if (ticket) {
      this.admin.getTicketMessages(ticket.Id).then(result => {
        let TicketFiles = [];
        const Messages = new Array<TicketMessage>();
        let currentDate = null;
        merchant.UnreadMessage -= ticket.UnreadedCount;
        ticket.UnreadedCount = 0;
        result.forEach(item => {
          const localDate = new Date(new Date(item.Created).getTime() - (new Date(item.Created).getTimezoneOffset() * 60 * 1000));
          const date = new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate()).toDateString();
          item = this.getMessageTime(item, localDate);
          if (currentDate !== date) {
            currentDate = date;
            const dateTime = {
              Text: currentDate,
              From: 'DateTime'
            } as TicketMessage;
            Messages.push(dateTime);
          }
          TicketFiles = [...TicketFiles, ...item.Files];
          Messages.push(item);
          if (!item.SupportReaded) {
            ticket.UnreadedCount += 1;
          }
        });
        merchant.UnreadMessage += ticket.UnreadedCount;
        ticket.Files = TicketFiles;
        ticket.Messages = Messages;
        this.expandedMerchant.expandedTicket = ticket;
        setTimeout(() => {
          const wrapper = document.getElementById('wrapper');
          wrapper.scrollTop = wrapper.scrollHeight;
        }, 500);
      });
    } else {
      this.expandedMerchant.expandedTicket = null;
    }
  }

  readAllMessages(merchant: Merchant, ticket: Ticket) {
    this.admin.readAllTicketMessages(ticket.Id).then(() => {
      merchant.UnreadMessage -= ticket.UnreadedCount;
      ticket.UnreadedCount = null;
      setTimeout(() => {
        ticket.Messages.forEach(item => {
          item.SupportReaded = true;
        });
      }, 500);
    });
  }

  createTicket(merchant: Merchant) {
    this.references.getTicketTypes().then(result => {
      const dialog = this.app.dialogue('Ticket', 'mark_chat_unread',
        'Create Ticket', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Ticket.get('MercId').setValue(merchant.Id);
        dialog.componentInstance.Ticket.get('MercId').disable();
        dialog.componentInstance.Websites = merchant.WebsiteSource.data;
        dialog.componentInstance.TicketTypes = result;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const website = dialog.componentInstance.Ticket.get('Website').value;
          const reason = dialog.componentInstance.Ticket.get('Reason').value;
          const type = dialog.componentInstance.Ticket.get('Type').value ? dialog.componentInstance.Ticket.get('Type').value['Name'] : null;
          const additionalData = JSON.parse(dialog.componentInstance.AdditionalData);
          this.admin.createTicket(merchant.Id, website, reason, type, additionalData).then().catch();
        }
      });
    });

  }

  createMessage(merchant: Merchant, ticket: Ticket, message: string, input?): void {
    if (message.length > 0) {
      this.admin.createTicketMessage(ticket.Id, ticket.AuthId, message).then(result => {
        const currentDate = new Date(new Date(result.Created).getFullYear(),
          new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
        const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
        result = this.getMessageTime(result, localDate);
        const lastMessage = ticket.Messages ? ticket.Messages[ticket.Messages.length - 1] : null;
        const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
          new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
        if (currentDate !== date) {
          const dateTime = {
            Text: currentDate.slice(0, currentDate.length - 13),
            From: 'DateTime'
          } as TicketMessage;
          ticket.Messages.push(dateTime);
        }
        result.SupportReaded = true;
        this.unreadMessage(this.expandedMerchant, result, true);
        ticket.Messages.push(result);
        ticket.Updated = new Date(result.Created).toLocaleString('RU');
        this.readAllMessages(merchant, ticket);
        setTimeout(() => {
          const wrapper = document.getElementById('wrapper');
          wrapper.scrollTop = wrapper.scrollHeight ? wrapper.scrollHeight : 0;
        }, 500);
        if (input) {
          input.value = '';
        }
      });
    }
  }

  unreadMessage(merchant: Merchant, message: TicketMessage, create?: boolean): void {
    this.admin.readTicketMessages(message.Id).then(result => {
      if (!create) {
        if (!result.SupportReaded) {
          merchant.expandedTicket.UnreadedCount += 1;
          merchant.UnreadMessage += 1;
        } else {
          merchant.expandedTicket.UnreadedCount -= 1;
          merchant.UnreadMessage -= 1;
        }
        Object.assign(message, result);
      }
    });
  }

  deleteMessage(merchant: Merchant, ticket: Ticket, message: TicketMessage): void {
    this.admin.deleteTicketMessage(message.Id).then(() => {
      if (!message.SupportReaded) {
        merchant.UnreadMessage -= 1;
        ticket.UnreadedCount -= 1;
      }
      if (message.Files) {
        message.Files.forEach(itemFile => {
          ticket.Files.forEach((file, i) => {
            if (file.StoreId === itemFile.StoreId) {
              ticket.Files.splice(i, 1);
            }
          });
        });
      }
      ticket.Messages.forEach((item, i) => {
        if (item.Id === message.Id) {
          ticket.Messages.splice(i, 1);
        }
      });
    });
  }

  addFile(event): void {
    if (event.target.files.length > 0) {
      this.files = event.target.files;
    }
  }

  submitSendFile(merchant: Merchant, ticket: Ticket, Message: string, input?): void {
    this.admin.registerUploadFile(this.files[0].name).then(fileId => {
      this.admin.sendFile(fileId, this.files)
        .then(() => {
          const file = {
            StoreId: fileId,
            FileName: this.files[0].name,
            FileType: this.files[0].name.slice(this.files[0].name.lastIndexOf('.') + 1),
            Description: 'Attached support'
          };
          this.admin.ticketsAnswerAttachFiles(ticket.Id, Message, [file]).then(result => {
            const currentDate = new Date(new Date(result.Created).getFullYear(),
              new Date(result.Created).getMonth(), new Date(result.Created).getDate()).toUTCString();
            const localDate = new Date(new Date(result.Created).getTime() - (new Date(result.Created).getTimezoneOffset() / 60 * 1000));
            result = this.getMessageTime(result, localDate);
            const lastMessage = ticket.Messages ? ticket.Messages[ticket.Messages.length - 1] : null;
            const date = lastMessage ? new Date(new Date(lastMessage.Created).getFullYear(),
              new Date(lastMessage.Created).getMonth(), new Date(lastMessage.Created).getDate()).toUTCString() : null;
            if (currentDate !== date) {
              const dateTime = {
                Text: currentDate.slice(0, currentDate.length - 13),
                From: 'DateTime'
              } as TicketMessage;
              ticket.Messages.push(dateTime);
            }
            result.SupportReaded = true;
            ticket.Files = [...ticket.Files, ...result.Files];
            ticket.Messages.push(result);
            ticket.Updated = new Date(result.Created).toLocaleString('RU');
            this.unreadMessage(this.expandedMerchant, result, true);
            setTimeout(() => {
              const wrapper = document.getElementById('wrapper');
              wrapper.scrollTop = wrapper.scrollHeight ? wrapper.scrollHeight : 0;
            }, 500);
            if (input) {
              input.value = '';
            }
            this.files = null;
          });
        })
        .catch(error => {
          this.app.say('warn', 'Error: ' + error.message,
            100, null, null, 'OK');
        });
    });
  }

  getMessageTime(item: TicketMessage, localDate): TicketMessage {
    let Hours: string;
    let Minutes: string;
    if (localDate.getHours() < 10) {
      Hours = '0' + localDate.getHours();
    } else {
      Hours = localDate.getHours().toString();
    }
    if (localDate.getMinutes() < 10) {
      Minutes = '0' + localDate.getMinutes();
    } else {
      Minutes = localDate.getMinutes().toString();
    }
    item.Time = Hours + ':' + Minutes;
    return item;
  }

  onRightClick(event: MouseEvent, ticketMessage: TicketMessage) {
    event.preventDefault();
    this.menuTopLeftPosition.x = event.clientX + 'px';
    this.menuTopLeftPosition.y = event.clientY + 'px';
    this.matMenuTrigger.menuData = {item: ticketMessage};
    const message = document.getElementById(ticketMessage.Id.toString());
    message.classList.add('message-active');
    this.matMenuTrigger.openMenu();
    document.addEventListener('contextmenu', this.RightClickListen);
    const menuSub = this.matMenuTrigger.menuClosed.subscribe(() => {
      message.classList.remove('message-active');
      document.removeEventListener('contextmenu', this.RightClickListen);
      menuSub.unsubscribe();
    });
  }

  setTicketInProcess(ticket: Ticket) {
    this.admin.ticketSetInProcess(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      result.AdditionalData = result.AdditionalData ? JSON.stringify(result.AdditionalData, null, 2) : null;
      Object.assign(ticket, result);
    });
  }

  setTicketWait(ticket: Ticket) {
    this.admin.ticketSetWait(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      result.AdditionalData = result.AdditionalData ? JSON.stringify(result.AdditionalData, null, 2) : null;
      Object.assign(ticket, result);
    });
  }

  setTicketCompleted(ticket: Ticket) {
    this.admin.ticketSetCompleted(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      result.AdditionalData = result.AdditionalData ? JSON.stringify(result.AdditionalData, null, 2) : null;
      Object.assign(ticket, result);
    });
  }

  setTicketCanceled(ticket: Ticket) {
    this.admin.ticketSetCanceled(ticket.Id).then(result => {
      result.Created = new Date(result.Created).toLocaleString('RU');
      result.Updated = result.Updated ? new Date(result.Updated).toLocaleString('RU') : null;
      result.AdditionalData = result.AdditionalData ? JSON.stringify(result.AdditionalData, null, 2) : null;
      Object.assign(ticket, result);
    });
  }

  // endregion

  // region Transactions

  getTransactionRelated() {
    this.admin.getTransactionRelatedData().then(result => {
      this.Gates = result.Gates;
      this.TerminalAccesses = result.Terminals;
      this.Currencies = result.Currencies;
      this.Directions = result.Directions;
      this.Places = result.Places;
      this.OperTypes = result.OperTypes;
      this.States = result.States;
    });
  }

  getTransactions(merchant: Merchant) {
    const website = this.TransactionsFilter.get('Website').value !== 'All' ? this.TransactionsFilter.get('Website').value : null;
    const DataBase = this.TransactionsFilter.get('DataBase').value;
    const Count = Number(this.TransactionsFilter.get('Count').value);
    const Direction = this.TransactionsFilter.get('Direction').value;
    const timeZone = -this.TransactionsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.TransactionsDate.get('start').value.getFullYear(), this.TransactionsDate.get('start').value.getMonth(), this.TransactionsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.TransactionsDate.get('end').value.getFullYear(), this.TransactionsDate.get('end').value.getMonth(), this.TransactionsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Filter = {};
    this.TransactionsFilter.get('MaskCard').value ? Filter['MaskCard'] = this.TransactionsFilter.get('MaskCard').value : null;
    this.TransactionsFilter.get('GateTransactionId').value ? Filter['GateTransactionId'] = this.TransactionsFilter.get('GateTransactionId').value : null;
    this.TransactionsFilter.get('TransactionId').value ? Filter['TransactionId'] = this.TransactionsFilter.get('TransactionId').value : null;
    this.TransactionsFilter.get('Amount').value ? Filter['Amount'] = this.TransactionsFilter.get('Amount').value : null;
    this.TransactionsFilter.get('Currency').value ? Filter['Currency'] = this.TransactionsFilter.get('Currency').value : null;
    this.TransactionsFilter.get('OperationType').value ? Filter['OperType'] = this.TransactionsFilter.get('OperationType').value : null;
    this.TransactionsFilter.get('State').value ? Filter['State'] = this.TransactionsFilter.get('State').value : null;

    this.admin.getTransactionList(merchant.Id, DateFrom, DateTo, DataBase, Direction, Count, {Website: website, ...Filter}).then(result => {
      this.updateTransaction(result);
      merchant.TransactionSource = new MatTableDataSource<Transaction>(result);
      this.app.say('accent', 'Received ' + result.length + ' Transactions');
    });
  }

  updateTransaction(transactions: Transaction[]) {
    transactions.forEach(item => {
      item.CreationDate = item.CreationDate ? new Date(item.CreationDate).toLocaleString('RU') : '------';
      if (item.Amount) {
        item.Amount.Value = item.Amount.Value ? (item.Amount.Value / Math.pow(10, item.Amount.MinorUnits)) : null;
      }
    });
  }

  createTransactionsCorrection(transactions: Transaction) {
    const dialog = this.app.dialogue('Templates', 'published_with_changes',
      'Correct Transactions Status', null, null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Correct'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Description: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const description = dialog.componentInstance.FormGroup.value.Description;
        this.admin.createTransactionsCorrection(transactions.TransactionId, description).then(() => {
          this.getTransactions(this.expandedMerchant);
          this.app.say('accent', 'Correct Transactions Success');
        });
      }
    });
  }

  // endregion

  // region PaymentRoutes

  getRelatedData(MercId: number) {
    this.admin.getPaymentRoutesRelatedData(MercId).then(result => {
      this.Websites = result.Websites;
      this.Currencies = result.Currencies;
      this.PaymentMethods = result.PaymentMethods;
      this.TerminalAccesses = result.TerminalAccesses;
      this.getRoutes(MercId);
    }).catch(() => {
      this.Websites = [];
      this.Currencies = [];
      this.PaymentMethods = [];
      this.TerminalAccesses = [];
      this.getRoutes(MercId);
    });
  }

  getRoutes(MercId: number) {
    this.message = 'Getting Data...';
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

  addRoute() {
    const MercId = this.expandedMerchant.Id;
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
      Priority: [100, Validators.required],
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
            Name: ''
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
            this.app.say('accent', `Route "${result.Id} - ${result.Name}" created.`);
          }).catch(() => {
          });
        }
      });
  }

  setRoutPriority(route: PaymentRoute, direction: 'Up' | 'Down') {
    const MercId = this.expandedMerchant.Id;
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

  copyRoute(route: PaymentRoute) {
    const MercId = this.expandedMerchant.Id;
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
    const MercId = this.expandedMerchant.Id;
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
    this.expandedMerchant.RouteSource = new MatTableDataSource<PaymentRoute>(this.PaymentRoutes);
    this.expandedMerchant.RouteSource.paginator = this.routePaginator;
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
        return -1;
      }
      if (a.Priority < b.Priority) {
        return 1;
      }
      return 0;
    });
    route.Rules.forEach(Rule => {
      this.TerminalAccesses.forEach(TerminalAccess => {
        if (Rule.TerminalAccessId === TerminalAccess.Id) {
          if (this.Gates) {
            this.Gates.forEach(provider => {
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

  applyRouteFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.expandedMerchant.RouteSource.filter = filterValue.trim().toLowerCase();
    if (this.expandedMerchant.RouteSource.paginator) {
      this.expandedMerchant.RouteSource.paginator.firstPage();
    }
  }

  expandRoute(route: PaymentRoute | null) {
    this.expandedMerchant.expandedRoute = route;
    if (route) {
      this.admin.getPaymentRouteRuleRelatedData(this.expandedMerchant.Id, route)
        .then(RelatedData => {
          this.Gates = RelatedData.Providers;
          this.CardCategories = RelatedData.CardCategories;
          this.CardBrands = RelatedData.CardBrands;
          this.CardCountries = RelatedData.CardCountries;
          this.CardTypes = RelatedData.CardTypes;
          this.admin.getPaymentRouteRules(this.expandedMerchant.Id, route)
            .then(rules => {
              route.Rules = rules;
              this.updateRouteView(route);
              route.Rules.forEach(item => {
                route.Rules.forEach(rule => {
                  if (item.Id !== rule.Id && item.Priority === rule.Priority && item.TerminalAccessId === rule.TerminalAccessId) {
                    item.Conflict = true;
                    rule.Conflict = true;
                  }
                });
              });
              route.rulesDataSource = new MatTableDataSource<PaymentRouteRule>(route.Rules);

              this.expandedMerchant.expandedRoute = route;
              // this.app.navigate('/home/gateway/payment_routes/detail/' + route.Id);
            })
            .catch(() => {
            });
        })
        .catch(() => {
        });
    }
  }

  setRoutState(route: PaymentRoute) {
    const MercId = this.expandedMerchant.Id;
    this.admin.setStatePaymentRoutes(MercId, route).then(result => {
      route.State = result.State;
      this.expandedMerchant.expandedRoute.State = result.State;
      this.PaymentRoutes.forEach(item => {
        if (item.Id === result.Id) {
          Object.assign(item, result);
        }
      });
      this.updateView();
    }).catch(() => {
    });
  }

  setRulePriority(rule: PaymentRouteRule, direction: 'Up' | 'Down') {
    const priority = rule.Priority;
    rule.Conflict = false;
    switch (direction) {
      case 'Up': {
        rule.Priority++;
        break;
      }
      case 'Down': {
        rule.Priority--;
        break;
      }
    }
    const MercId = this.expandedMerchant.Id;
    this.admin.setPriorityPaymentRouteRule(MercId, rule).then(result => {
      rule.Priority = result.Priority;
      this.updateView();
    }).catch(() => {
      rule.Priority = priority;
    });
  }

  editRules(Rule: PaymentRouteRule) {
    const MercId = this.expandedMerchant.Id;
    const dialog = this.app.dialogue('Rules', 'edit_note',
      `Edit Rules for Terminal ${Rule.TerminalAccess.Id} - ${Rule.TerminalAccess.Name}`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.CardCategories = this.CardCategories;
    dialog.componentInstance.CardBrands = this.CardBrands;
    dialog.componentInstance.CardCountries = this.CardCountries;
    dialog.componentInstance.CardTypes = this.CardTypes;
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      PaymentSystems: [Rule.PaymentSystems],
      CardTypes: [Rule.CardTypes],
      CardCategories: [Rule.CardCategories],
      CardBanks: [Rule.CardBanks],
      IPCountries: [Rule.IPCountries],
      BinCountries: [Rule.BinCountries],
      BinList: [Rule.BinList],

      MinAmount: [Rule.MinAmount],
      MaxAmount: [Rule.MaxAmount],
      FixAmount: [Rule.FixAmount],

      SuccessCardCount: [Rule.CardCount?.Success],
      FailedCardCount: [Rule.CardCount?.Failed],
      PeriodCardCount: [Rule.CardCount?.Period],

      SuccessTerminalCount: [Rule.TerminalCount?.Success],
      FailedTerminalCount: [Rule.TerminalCount?.Failed],
      PeriodTerminalCount: [Rule.TerminalCount?.Period]
    });
    dialog.componentInstance.setAmountRules(dialog.componentInstance.FormGroup);
    dialog.componentInstance.setCountRules(dialog.componentInstance.FormGroup);
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateRule = {
          MercId,
          ...Rule,
          ...dialog.componentInstance.FormGroup.value,
        };

        updateRule.CardCount = updateRule.PeriodCardCount && updateRule.SuccessCardCount && updateRule.FailedCardCount ? {
          Success: updateRule.SuccessCardCount,
          Failed: updateRule.FailedCardCount,
          Period: updateRule.PeriodCardCount
        } : updateRule.PeriodCardCount && updateRule.SuccessCardCount && !updateRule.FailedCardCount ? {
          Success: updateRule.SuccessCardCount,
          Period: updateRule.PeriodCardCount,
          FailedCounterId: updateRule.CardCount?.FailedCounterId
        } : updateRule.PeriodCardCount && !updateRule.SuccessCardCount && updateRule.FailedCardCount ? {
          Failed: updateRule.FailedCardCount,
          Period: updateRule.PeriodCardCount,
          SuccessCounterId: updateRule.CardCount?.SuccessCounterId,
        } : !updateRule.PeriodCardCount && !updateRule.SuccessCardCount && !updateRule.FailedCardCount && updateRule.CardCount?.SuccessCounterId && updateRule.CardCount?.FailedCounterId ? {
          SuccessCounterId: updateRule.CardCount?.SuccessCounterId,
          FailedCounterId: updateRule.CardCount?.FailedCounterId
        } : null;
        delete updateRule.SuccessCardCount;
        delete updateRule.FailedCardCount;
        delete updateRule.PeriodCardCount;

        updateRule.TerminalCount = updateRule.PeriodTerminalCount && updateRule.SuccessTerminalCount && updateRule.FailedTerminalCount ? {
          Success: updateRule.SuccessTerminalCount,
          Failed: updateRule.FailedTerminalCount,
          Period: updateRule.PeriodTerminalCount
        } : updateRule.PeriodTerminalCount && updateRule.SuccessTerminalCount && !updateRule.FailedTerminalCount ? {
          Success: updateRule.SuccessTerminalCount,
          Period: updateRule.PeriodTerminalCount,
          FailedCounterId: updateRule.TerminalCount?.FailedCounterId
        } : updateRule.PeriodTerminalCount && !updateRule.SuccessTerminalCount && updateRule.FailedTerminalCount ? {
          Failed: updateRule.FailedTerminalCount,
          Period: updateRule.PeriodTerminalCount,
          SuccessCounterId: updateRule.TerminalCount?.SuccessCounterId,
        } : !updateRule.PeriodTerminalCount && !updateRule.SuccessTerminalCount && !updateRule.FailedTerminalCount && updateRule.TerminalCount?.SuccessCounterId && updateRule.TerminalCount?.FailedCounterId ? {
          SuccessCounterId: updateRule.TerminalCount?.SuccessCounterId,
          FailedCounterId: updateRule.TerminalCount?.FailedCounterId
        } : null;
        delete updateRule.SuccessTerminalCount;
        delete updateRule.FailedTerminalCount;
        delete updateRule.PeriodTerminalCount;

        delete updateRule.TerminalAccess;
        delete updateRule.BinCountriesView;
        delete updateRule.IPCountriesView;
        delete updateRule.Conflict;
        this.admin.updatePaymentRouteRule(updateRule).then(result => {
          this.expandedMerchant.expandedRoute.Rules.forEach(rule => {
            if (rule.Id === Rule.Id) {
              Object.assign(rule, result);
            }
          });
          this.updateView();
        });
      }
    });
  }

  addTerminal() {
    const MercId = this.expandedMerchant.Id;
    const dialog = this.app.dialogue('Templates', 'add_circle',
      `Add Terminal for Payment Rout: ${this.expandedMerchant.expandedRoute.Id}`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Provider: [null, Validators.required],
      TerminalAccessId: [null, Validators.required],
      Priority: [100, Validators.required]
    });
    const filteredTerminals = dialog.componentInstance.FormGroup.get('Provider').valueChanges
      .pipe(
        startWith(''),
        map(provider => provider ? this._filtrateTerminals(true, provider['Terminals'], 'Enabled') : [])
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Provider',
          control: 'Provider',
          options: this.Gates,
          fullValue: true,
          prop: 'Name'
        },
        {
          type: 'select',
          label: 'Terminal',
          control: 'TerminalAccessId',
          options: filteredTerminals,
          async: true,
          prop: 'Id',
          propName: 'Name',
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
    setTimeout(() => {
      dialog.componentInstance.FormGroup.get('Provider').setValue(this.Gates[0]);
    });
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const newRule = {
            MercId,
            PaymentRouteId: this.expandedMerchant.expandedRoute.Id,
            ...dialog.componentInstance.FormGroup.value,
          };
          delete newRule.Provider;
          this.admin.addPaymentRouteRule(newRule).then(() => {
            this.expandRoute(this.expandedMerchant.expandedRoute);
          });
        }
      });
  }

  removeTerminal(Rule: PaymentRouteRule) {
    const MercId = this.expandedMerchant.Id;
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Terminal "${Rule.TerminalAccessId} - ${Rule.TerminalAccess.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deletePaymentRouteRule(MercId, Rule).then(() => {
          this.expandRoute(this.expandedMerchant.expandedRoute);
        });
      }
    });
  }

  // endregion

  // region Providers

  getProviderAccess(merchant: Merchant) {
    this.references.getRelatedProviderAccess(merchant.Id).then(result => {
      console.log(result);
      const dialog = this.app.dialogue('ProviderAccess', 'multiple_stop',
        'Providers', 'Merchant ID: ' + merchant.Id, null, {
          edit: false,
          width: '60%',
          disableClose: false,
          Submit: 'Close',
          MerchantId: merchant.Id
        });
      dialog.afterOpened().subscribe(() => {
        let availableProviders: Provider[] = [];
        result.Providers.forEach(provider => {
          result.ProviderAccesses.forEach(access => {
            if (provider.Gate === access.Gate) {
              provider['Disabled'] = true;
            }
          });
        });
        Object.assign(availableProviders, result.Providers);
        result.ProviderAccesses.forEach(access => {
          availableProviders.forEach((provider, i) => {
            if (provider.Id === access.ProviderId) {
              availableProviders.splice(i, 1);
            }
          });
        });
        dialog.componentInstance.AllProviders = result.Providers;
        dialog.componentInstance.AvailableProviders = availableProviders;
        dialog.componentInstance.ProvidersAccess = result.ProviderAccesses;
        dialog.componentInstance.GateTypes = result.GateTypes;
      });
    });
  }

  // endregion

  // region Checkout Page
  getAllCheckoutPage(MercId: number) {
    this.admin.getAllCheckoutPage(MercId).then(result => {
      result.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return 1;
        }
        if (a.AuthId < b.AuthId) {
          return -1;
        }
      });
      this.expandedMerchant.CheckoutSource = new MatTableDataSource<CheckoutPage>(result);
      this.expandedMerchant.CheckoutSource.paginator = this.checkoutPaginator;
    });
  }

  getAllPermissionsRoles(MercId: number) {
    this.admin.getAllPermissionRoles(MercId).then(result => {
      this.expandedMerchant.PermissionRolesSource = new MatTableDataSource<PermissionRole>(result);
      this.expandedMerchant.PermissionRolesSource.paginator = this.permissionRolesPaginator;
    });
  }

  addCheckoutPage(MercId: number) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Add Checkout Page', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: [null, Validators.required],
        Website: [null, Validators.required],
        PaymentMethods: [null, Validators.required],
        Languages: [null, Validators.required],

        Favicon: [null],
        LogoUrl: [null],
        FontUrl: [null],
        BannerUrl: [null],

        FontColor: ['#202020', Validators.required],
        BackgroundColor: ['#FFFFFF', Validators.required],
        BannerColor: ['#E1E1E17F', Validators.required],
        ButtonColor: ['#000000', Validators.required],
        ButtonFontColor: ['#FFFFFF', Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Website',
            control: 'Website',
            options: this.CheckoutData.Websites,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          },
        ],
        [
          {
            type: 'select',
            label: 'Payment Methods',
            control: 'PaymentMethods',
            options: this.CheckoutData.PaymentMethods,
            multiple: true,
            prop: 'Id',
            propName: 'Name'
          }
        ],
        [
          {
            type: 'select',
            label: 'Languages',
            control: 'Languages',
            options: this.CheckoutData.Languages,
            fullValue: true,
            multiple: true,
            prop: 'Name'
          }
        ],
        [
          {
            type: 'input',
            label: 'Font Color',
            control: 'FontColor'
          },
          {
            type: 'input',
            label: 'Background Color',
            control: 'BackgroundColor'
          },
          {
            type: 'input',
            label: 'Banner Color',
            control: 'BannerColor'
          },
          {
            type: 'input',
            label: 'Button Color',
            control: 'ButtonColor'
          },
          {
            type: 'input',
            label: 'Button Font Color',
            control: 'ButtonFontColor'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const NewCheckoutPage = {
              ...dialog.componentInstance.FormGroup.value
            };
            NewCheckoutPage.AuthId = NewCheckoutPage.Website.Id;
            NewCheckoutPage.Website = NewCheckoutPage.Website.Name;
            this.admin.addCheckoutPage(MercId, NewCheckoutPage).then(() => {
              this.getAllCheckoutPage(MercId);
            });
          }
        });
    });
  }

  editCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'edit_note',
        'Edit Checkout Page', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      const website = this.CheckoutData.Websites.find(website => website.Id === CheckoutPage.AuthId);
      const paymentMethods = CheckoutPage.PaymentMethods.map(method => {
        return method.Id;
      });
      const languages = this.CheckoutData.Languages.filter(lang =>
        CheckoutPage.Languages.some(lan => lan.Alpha2 === lang.Alpha2)
      );
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Id: [CheckoutPage.Id, Validators.required],
        Name: [CheckoutPage.Name, Validators.required],
        Website: [website, Validators.required],
        PaymentMethods: [paymentMethods, Validators.required],
        Languages: [languages, Validators.required],

        Favicon: [CheckoutPage.Favicon],
        LogoUrl: [CheckoutPage.LogoUrl],
        FontUrl: [CheckoutPage.FontUrl],
        BannerUrl: [CheckoutPage.BannerUrl],

        FontColor: [CheckoutPage.FontColor, Validators.required],
        BackgroundColor: [CheckoutPage.BackgroundColor, Validators.required],
        BannerColor: [CheckoutPage.BannerColor, Validators.required],
        ButtonColor: [CheckoutPage.ButtonColor, Validators.required],
        ButtonFontColor: [CheckoutPage.ButtonFontColor, Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Website',
            control: 'Website',
            options: this.CheckoutData.Websites,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          },
        ],
        [
          {
            type: 'select',
            label: 'Payment Methods',
            control: 'PaymentMethods',
            options: this.CheckoutData.PaymentMethods,
            multiple: true,
            prop: 'Id',
            propName: 'Name'
          }
        ],
        [
          {
            type: 'select',
            label: 'Languages',
            control: 'Languages',
            options: this.CheckoutData.Languages,
            fullValue: true,
            multiple: true,
            prop: 'Name'
          }
        ],
        [
          {
            type: 'fileControl',
            label: 'Favicon',
            control: 'Favicon',
            accept: 'image/*'
          },
          {
            type: 'fileControl',
            label: 'Logo',
            control: 'LogoUrl',
            accept: 'image/*'
          },
          {
            type: 'fileControl',
            label: 'Font',
            control: 'FontUrl',
          },
          {
            type: 'fileControl',
            label: 'Banner',
            control: 'BannerUrl',
            accept: 'image/*'
          },
        ],
        [
          {
            type: 'input',
            label: 'Font Color',
            control: 'FontColor'
          },
          {
            type: 'input',
            label: 'Background Color',
            control: 'BackgroundColor'
          },
          {
            type: 'input',
            label: 'Banner Color',
            control: 'BannerColor'
          },
          {
            type: 'input',
            label: 'Button Color',
            control: 'ButtonColor'
          },
          {
            type: 'input',
            label: 'Button Font Color',
            control: 'ButtonFontColor'
          },
        ]
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const UpdateCheckoutPage = {
              ...dialog.componentInstance.FormGroup.value
            };
            UpdateCheckoutPage.AuthId = UpdateCheckoutPage.Website.Id;
            UpdateCheckoutPage.Website = UpdateCheckoutPage.Website.Name;
            this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
            if (CheckoutPage.Favicon !== UpdateCheckoutPage.Favicon && UpdateCheckoutPage.Favicon !== null) {
              this.admin.registerUploadFile(CheckoutPage.Id + '_' + 'Favicon')
                .then(fileId => {
                  this.admin.sendFile(fileId, [UpdateCheckoutPage.Favicon])
                    .then(() => {
                      UpdateCheckoutPage.Favicon = '/files/' + fileId;
                      this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                    })
                    .catch(error => {
                      this.app.say('warn', 'Error: ' + error.message,
                        100, null, null, 'OK');
                    });
                })
                .catch(() => {
                  UpdateCheckoutPage.Favicon = '';
                  this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                });
            }
            if (CheckoutPage.LogoUrl !== UpdateCheckoutPage.LogoUrl && UpdateCheckoutPage.LogoUrl !== null) {
              this.admin.registerUploadFile(CheckoutPage.Id + '_' + 'LogoUrl')
                .then(fileId => {
                  this.admin.sendFile(fileId, [UpdateCheckoutPage.LogoUrl])
                    .then(() => {
                      UpdateCheckoutPage.LogoUrl = '/files/' + fileId;
                      this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                    })
                    .catch(error => {
                      this.app.say('warn', 'Error: ' + error.message,
                        100, null, null, 'OK');
                    });
                })
                .catch(() => {
                  UpdateCheckoutPage.LogoUrl = '';
                  this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                });
            }
            if (CheckoutPage.BannerUrl !== UpdateCheckoutPage.BannerUrl && UpdateCheckoutPage.BannerUrl !== null) {
              this.admin.registerUploadFile(CheckoutPage.Id + '_' + 'BannerUrl')
                .then(fileId => {
                  this.admin.sendFile(fileId, [UpdateCheckoutPage.BannerUrl])
                    .then(() => {
                      UpdateCheckoutPage.BannerUrl = '/files/' + fileId;
                      this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                    })
                    .catch(error => {
                      this.app.say('warn', 'Error: ' + error.message,
                        100, null, null, 'OK');
                    });
                })
                .catch(() => {
                  UpdateCheckoutPage.BannerUrl = '';
                  this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                });
            }
            if (CheckoutPage.FontUrl !== UpdateCheckoutPage.FontUrl && UpdateCheckoutPage.FontUrl !== null) {
              this.admin.registerUploadFile(CheckoutPage.Id + '_' + 'FontUrl')
                .then(fileId => {
                  this.admin.sendFile(fileId, [UpdateCheckoutPage.FontUrl])
                    .then(() => {
                      UpdateCheckoutPage.FontUrl = '/files/' + fileId;
                      this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                    })
                    .catch(error => {
                      this.app.say('warn', 'Error: ' + error.message,
                        100, null, null, 'OK');
                    });
                })
                .catch(() => {
                  UpdateCheckoutPage.FontUrl = '';
                  this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
                });
            }
          }
        });
    });
  }


  editCheckoutPageInputs(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.getRelatedDataCheckoutPage(MercId).then(result => {
      this.CheckoutData = result;
      const dialog = this.app.dialogue('Templates', 'design_services',
        'Edit Custom Inputs', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({});
      dialog.componentInstance.FormFields = [];
      this.CheckoutData.CustomInputs.forEach(Field => {
        const Input = CheckoutPage.CustomInputs?.find(Input => Input.Name === Field.Name);
        const value = Input ? Input.Required ? 'Is Required' : 'Is Optional' : 'Not Used';
        dialog.componentInstance.FormGroup.registerControl(Field.Name, new FormControl(value, Validators.required));
        dialog.componentInstance.FormFields.push([{
          type: 'select',
          label: Field.Name,
          control: Field.Name,
          options: ['Not Used', 'Is Required', 'Is Optional']
        }]);
      });
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const paymentMethods = CheckoutPage.PaymentMethods.map(method => {
              return method.Id;
            });
            const UpdateCheckoutPage = {
              ...CheckoutPage,
              PaymentMethods: paymentMethods
            };
            const customInputs = dialog.componentInstance.FormGroup.value;
            UpdateCheckoutPage.CustomInputs = [];
            this.CheckoutData.CustomInputs.find(item => {
              if (customInputs[item.Name] !== 'Not Used') {
                const input = {
                  ...item,
                  Required: customInputs[item.Name] === 'Is Required'
                };
                UpdateCheckoutPage.CustomInputs.push(input);
              }
            });
            this.updateCheckoutPage(MercId, UpdateCheckoutPage, CheckoutPage);
          }
        });
    });
  }

  updateCheckoutPage(MercId: number, UpdateCheckoutPage: CheckoutPage, CheckoutPage?: CheckoutPage) {
    this.admin.updateCheckoutPage(MercId, UpdateCheckoutPage).then(result => {
      result.PaymentMethods = result.PaymentMethods.map(item => {
        return this.CheckoutData.PaymentMethods.find(method => method.Id === item);
      });
      Object.assign(CheckoutPage, result);
    });
  }

  setActivityCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    this.admin.setActiveCheckoutPage(MercId, CheckoutPage).then(result => {
      this.expandedMerchant.CheckoutSource.data.forEach(CheckoutPage => {
        result.forEach(item => {
          if (item.Id === CheckoutPage.Id) {
            CheckoutPage.Active = item.Active;
          }
        });
      });
    });
  }

  deleteCheckoutPage(MercId: number, CheckoutPage: CheckoutPage) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Checkout Page "${CheckoutPage.Id} - ${CheckoutPage.Name}" ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteCheckoutPage(MercId, CheckoutPage).then(() => {
          this.getAllCheckoutPage(MercId);
        });
      }
    });
  }

  applyCheckoutFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.expandedMerchant.CheckoutSource.filter = filterValue.trim().toLowerCase();
    if (this.expandedMerchant.CheckoutSource.paginator) {
      this.expandedMerchant.CheckoutSource.paginator.firstPage();
    }
  }

  // endregion


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.dataSource.data = this.MERCHANTS;
    this.dataSource.data = this.dataSource.data.filter(merchant => merchant[this.FilterBy]?.toString().toLowerCase().includes(filterValue));
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: AuthMethod, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any>Object).values(data);

        filterArray.forEach(filter => {
          const customFilter = [];
          columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
          matchFilter.push(customFilter.some(Boolean)); // OR
        });

        return matchFilter.every(Boolean); // AND
      };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }

  exportRegistry(merchant: Merchant) {
    console.log(merchant);
    const registry = [];
    merchant.TransactionSource.data.forEach(item => {
      const transaction = {
        ...item, ...{
          Amount: item.Amount ? item.Amount.Value * Math.pow(10, item.Amount.MinorUnits) : null,
          AmountCurrency: item.Amount?.Currency,
          AmountMinorUnits: item.Amount?.MinorUnits,
          TotalFee: item.TotalFee ? item.TotalFee.Value * Math.pow(10, item.TotalFee.MinorUnits) : null,
          TotalFeeCurrency: item.TotalFee?.Currency,
          TotalFeeMinorUnits: item.TotalFee?.MinorUnits,
          RollingReserve: item.RollingReserve ? item.RollingReserve.Value * Math.pow(10, item.RollingReserve.MinorUnits) : null,
          RollingReserveCurrency: item.RollingReserve?.Currency,
          RollingReserveMinorUnits: item.RollingReserve?.MinorUnits
        }
      };
      delete transaction.AdditionalInfo;
      delete transaction.Details;
      registry.push(transaction);
    });
    this.app.exportAsExcelFile(registry, 'Transactions_Merchant_' + merchant.Id);
  }

  ngOnDestroy() {
    if (this.eventSub) {
      this.eventSub.unsubscribe();
    }
  }

  private _filtrateTerminals(value, array, key): { Id: number; Name: string; }[] {
    const filterValue = typeof value === 'string' ? value.toLowerCase() : value;
    return array.filter(option => typeof value === 'string' ? option[key].toLowerCase().includes(filterValue) : option[key] === filterValue);
  }
}


