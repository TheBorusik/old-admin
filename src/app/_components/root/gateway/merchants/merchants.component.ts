import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  AdminAreaService,
  Auth,
  AuthSetting,
  Country,
  Indicator,
  Limit,
  Merchant,
  Operator,
  PaymentRoute,
  Provider,
  Rate,
  Terminal,
  Ticket,
  TicketMessage,
  Transaction
} from '../../../../_services/admin-area/admin-area.service';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {AddSettingsDialogComponent} from './add-settings-dialog/add-settings-dialog.component';
import {AddRatesDialogComponent} from './add-rates-dialog/add-rates-dialog.component';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatMenuTrigger} from '@angular/material/menu';
import {SubscriptionLike} from 'rxjs';
import {EventTypes, WebSocketService} from '../../../../_services/web-socket/web-socket.service';
import {Currency, ReferencesService, Type} from '../../../../_services/references/references.service';
import {CloneSettingsFeesDialogComponent} from './clone-settings-fees-dialog/clone-settings-fees-dialog.component';
import {MatSort} from '@angular/material/sort';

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
  eventSub: SubscriptionLike;

  menuTopLeftPosition = {x: '0', y: '0'};
  RightClickListen;

  MERCHANTS: Merchant[] = [];
  displayedColumns = ['Id', 'Name', 'Phone', 'Email', 'Action'];
  ticketColumns = ['Id', 'Website', 'Reason', 'Created', 'Status', 'Action'];
  websiteColumns = ['AuthId', 'Name', 'SuccessUrl', 'FailedUrl', 'Action'];
  settingColumns = ['Id', 'Gate', 'OperType', 'Mps', 'Channel', 'Currency', 'Country', 'Action'];
  rateColumns = ['Id', 'Name', 'FeeType', 'Formula', 'BeginDate', 'EndDate', 'Action'];
  operatorColumns = ['AuthId', 'Name', 'Email', 'Phone', 'Action'];
  limitsColumns = ['Id', 'InitDate', 'Terminal', 'Type', 'Days', 'LimitAmount', 'MinAmount', 'MaxAmount', 'Currency', 'Gate',
    'OperType', 'PaymentSystem', 'Channel', 'CardNumber', 'Action'];
  transactionColumns = ['DateTime', 'ExtId', 'Website', 'TransactionMethod', 'State', 'PaymentSystem',
    'CardNumber', 'Amount', 'Currency', 'Action'];
  routeColumns = ['Id', 'Priority', 'Name', 'MercId', 'Website', 'Currency', 'PaymentSystem', 'Action'];
  providerColumns = ['ProviderId', 'Name', 'FullName', 'Description', 'Action'];

  dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
  expandedMerchant: Merchant | null;

  autoScroll: boolean;

  paginator: MatPaginator;
  settingPaginator: MatPaginator;
  routePaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  settingPaginatorPageIndex: number = 0;
  pageSize: number;
  settingPageSize: number;
  routePageSize: number;

  message: string;
  FilterBy = 'Id';

  RoutesCard: boolean;
  files: any;

  Currencies: Currency[] = [];
  PaymentSystems: Type[] = [];
  Websites: Auth[] = [];
  Countries: Country[] = [];

  TransactionsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });
  TransactionsFilter: FormGroup = this.formBuilder.group({
    Type: ['Acquiring', Validators.required],
    Count: ['100', Validators.required],
    Website: ['All'],
    DataBase: ['BackPay', Validators.required],
    MaskCard: [null],
    TransactionId: [null],
    OrderId: [null],
    Amount: [null],
    Currency: [null],
    OperationType: [null],
    State: [null]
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
    this.app.getStorage('SettingPageSize').then(result => {
      this.settingPageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('RoutePageSize').then(result => {
      this.routePageSize = result ? Number(result) : 5;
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

  @ViewChild('settingPaginator', {static: false}) set SettingPaginator(paginator: MatPaginator) {
    this.settingPaginator = paginator;
    if (this.settingPaginator) {
      this.settingPageSize = this.settingPaginator.pageSize;
      this.app.setStorage('SettingPageSize', this.settingPaginator.pageSize);
      if (this.settingPaginator.pageIndex > 0) {
        this.settingPaginatorPageIndex = this.settingPaginator.pageIndex;
      }
    }
  }

  @ViewChild('routePaginator', {static: false}) set RoutePaginator(paginator: MatPaginator) {
    this.routePaginator = paginator;
    if (this.routePaginator) {
      this.routePageSize = this.routePaginator.pageSize;
      this.app.setStorage('RoutePageSize', this.routePaginator.pageSize);
      // this.expandedMerchant.RouteSource.paginator = this.routePaginator;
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

  // getMerchants() {
  //   this.message = 'Getting Merchants...';
  //   this.admin.MerchantDetail = null;
  //   this.admin.UserDetail = null;
  //   this.admin.getMerchantTree()
  //     .then(merchants => {
  //       merchants.forEach(merchant => {
  //         merchant.Created = new Date(merchant.Created).toLocaleString('RU');
  //         merchant.Updated = new Date(merchant.Updated).toLocaleString('RU');
  //         merchant.AgreementDate = new Date(merchant.AgreementDate).toLocaleString('RU');
  //         merchant.UnreadMessage = 0;
  //         merchant.TicketSource = new MatTableDataSource<Ticket>([]);
  //         merchant.Children[0].Children.forEach(website => {
  //           website.Created = new Date(website.Created).toLocaleString('RU');
  //           website.Updated = new Date(website.Updated).toLocaleString('RU');
  //           website.Children.forEach(setting => {
  //             setting.Created = new Date(setting.Created).toLocaleString('RU');
  //             setting.Updated = new Date(setting.Updated).toLocaleString('RU');
  //             setting.RateSource = new MatTableDataSource<Rate>([]);
  //           });
  //           website.Children.sort((a, b) => {
  //             if (a.Id > b.Id) {
  //               return -1;
  //             }
  //             if (a.Id < b.Id) {
  //               return 1;
  //             }
  //           });
  //           website.SettingSource = new MatTableDataSource<AuthSetting>(website.Children);
  //           website.SettingSource.paginator = this.settingPaginator;
  //           delete website.Children;
  //           delete website.Entity;
  //         });
  //         merchant.Children[0].Children.sort((a, b) => {
  //           if (a.AuthId > b.AuthId) {
  //             return -1;
  //           }
  //           if (a.AuthId < b.AuthId) {
  //             return 1;
  //           }
  //         });
  //         merchant.WebsiteSource = new MatTableDataSource<Auth>(merchant.Children[0].Children);
  //         merchant.Children[1].Children.forEach(operator => {
  //           operator.Created = new Date(operator.Created).toLocaleString('RU');
  //           operator.Updated = new Date(operator.Updated).toLocaleString('RU');
  //         });
  //         merchant.Children[1].Children.sort((a, b) => {
  //           if (a.AuthId > b.AuthId) {
  //             return -1;
  //           }
  //           if (a.AuthId < b.AuthId) {
  //             return 1;
  //           }
  //         });
  //         merchant.OperatorSource = new MatTableDataSource<Operator>(merchant.Children[1].Children);
  //         merchant.TransactionSource = new MatTableDataSource<Transaction>([]);
  //         merchant.LimitsSource = new MatTableDataSource<Indicator>([]);
  //         merchant.ProviderSource = new MatTableDataSource<Provider>([]);
  //         delete merchant.Children;
  //         delete merchant.Entity;
  //       });
  //       this.MERCHANTS = merchants;
  //       this.MERCHANTS.sort((a, b) => {
  //         if (a.Id > b.Id) {
  //           return -1;
  //         }
  //         if (a.Id < b.Id) {
  //           return 1;
  //         }
  //       });
  //       this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
  //       this.message = 'Getting Tickets...';
  //       this.admin.getAllTickets()
  //         .then(tickets => {
  //           merchants.forEach(merchant => {
  //             const merchantTickets: Ticket[] = [];
  //             tickets.forEach(ticket => {
  //               if (ticket.MercId === merchant.Id) {
  //                 merchant.UnreadMessage += ticket.UnreadedCount;
  //                 merchantTickets.push(ticket);
  //               }
  //             });
  //             merchantTickets.sort((a, b) => {
  //               if (a.Id > b.Id) {
  //                 return -1;
  //               } else {
  //                 return 1;
  //               }
  //             });
  //             merchant.TicketSource = new MatTableDataSource<Ticket>(merchantTickets);
  //           });
  //           this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
  //           this.message = 'Getting Limits...';
  //           this.admin.getAllLimits()
  //             .then(indicators => {
  //               merchants.forEach(merchant => {
  //                 const merchantLimits: Indicator[] = [];
  //                 indicators.forEach(indicator => {
  //                   if (indicator.MercId === merchant.Id) {
  //                     indicator.Limit.InitDate = new Date(indicator.Limit.InitDate).toLocaleString('RU');
  //                     indicator.Limit.PeriodStart = new Date(indicator.Limit.PeriodStart).toLocaleString('RU');
  //                     indicator.Limit.PeriodEnd = new Date(indicator.Limit.PeriodEnd).toLocaleString('RU');
  //                     indicator.Limit.CurrentAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.CurrentAmount);
  //                     indicator.Limit.LimitAmount = this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.LimitAmount);
  //                     indicator.Limit.MaxAmount = indicator.Limit.MaxAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MaxAmount) : null;
  //                     indicator.Limit.MinAmount = indicator.Limit.MinAmount ? this.app.AmountFormatter(indicator.Currency).format(indicator.Limit.MinAmount) : null;
  //                     merchantLimits.push(indicator);
  //                   }
  //                 });
  //                 merchantLimits.sort((a, b) => {
  //                   if (a.Id > b.Id) {
  //                     return -1;
  //                   } else {
  //                     return 1;
  //                   }
  //                 });
  //                 merchant.LimitsSource = new MatTableDataSource<Indicator>(merchantLimits);
  //               });
  //               this.message = null;
  //             })
  //             .catch(reject => {
  //               this.message = reject;
  //             });
  //         })
  //         .catch(reject => {
  //           this.message = reject;
  //         });
  //     })
  //     .catch(reject => {
  //       this.message = reject;
  //     });
  // }

  getMerchants() {
    this.message = 'Getting Merchants...';
    this.admin.MerchantDetail = null;
    this.admin.UserDetail = null;
    this.admin.getMerchants()
      .then(merchants => {
        merchants.forEach(merchant => {
          merchant.Created = new Date(merchant.Created).toLocaleString('RU');
          merchant.Updated = new Date(merchant.Updated).toLocaleString('RU');
          merchant.AgreementDate = new Date(merchant.AgreementDate).toLocaleString('RU');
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
        website.Children.forEach(setting => {
          setting.Created = new Date(setting.Created).toLocaleString('RU');
          setting.Updated = new Date(setting.Updated).toLocaleString('RU');
          setting.RateSource = new MatTableDataSource<Rate>([]);
        });
        website.Children.sort((a, b) => {
          if (a.Id > b.Id) {
            return -1;
          }
          if (a.Id < b.Id) {
            return 1;
          }
        });
        website.SettingSource = new MatTableDataSource<AuthSetting>(website.Children);
        website.SettingSource.paginator = this.settingPaginator;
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
      delete result.Children;
      delete result.Entity;
    });
  }

  getWebsites(merchant: Merchant) {
    this.admin.getMerchantAuth(merchant.Id).then(result => {
      result.forEach(website => {
        website.Created = new Date(website.Created).toLocaleString('RU');
        website.Updated = new Date(website.Updated).toLocaleString('RU');
        website.SettingSource = new MatTableDataSource<AuthSetting>([]);
      });
      result.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return -1;
        }
        if (a.AuthId < b.AuthId) {
          return 1;
        }
      });
      merchant.WebsiteSource = new MatTableDataSource<Auth>(result);
    });
    // AuthsMerchantGet
  }

  getTerminalAccess(merchant: Merchant) {
    this.references.getGateType().then(allGate => {
      this.admin.getTerminals().then(allTerminals => {
        allTerminals.sort((a, b) => {
          if (a.Gate > b.Gate) {
            return 1;
          }
          if (a.Gate < b.Gate) {
            return -1;
          }
        });
        this.admin.getTerminalAccesses(merchant.Id).then(terminalAccess => {
          terminalAccess.sort((a, b) => {
            if (a.TerminalAccessId > b.TerminalAccessId) {
              return 1;
            }
            if (a.TerminalAccessId < b.TerminalAccessId) {
              return -1;
            }
          });
          this.admin.getAccountByOwner(merchant.Id, false).then(accountAccess => {
            accountAccess.sort((a, b) => {
              if (a.AccountId > b.AccountId) {
                return 1;
              }
              if (a.AccountId < b.AccountId) {
                return -1;
              }
            });
            this.admin.getScanFraudGetByMerchant(merchant.Id).then(frauds => {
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
                Object.assign(availableTerminals, allTerminals);
                // availableTerminals.forEach(terminal => {
                //   allGate.forEach((gate, i) => {
                //     if (gate.Name === terminal.Gate) {
                //       allGate.splice(i, 1);
                //     }
                //   });
                // });
                terminalAccess.forEach(access => {
                  availableTerminals.forEach((terminal, i) => {
                    if (terminal.Id === access.TerminalId) {
                      access['OriginalEnabled'] = terminal.Enabled;
                      availableTerminals.splice(i, 1);
                    }
                  });
                });
                dialog.componentInstance.AllTerminals = allTerminals;
                dialog.componentInstance.AvailableTerminals = availableTerminals;
                dialog.componentInstance.TerminalsAccess = terminalAccess;
                dialog.componentInstance.AccountsAccess = accountAccess;
                dialog.componentInstance.Frauds = frauds;
                dialog.componentInstance.GateTypes = allGate;
                // dialog.componentInstance.Providers = providers;
                // dialog.componentInstance.Currencies = Currencies;
              });
            });
          });
        });
      });
    });
  }

  getRoles(auth: Auth | AuthSetting) {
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

  getPermissions(auth: Auth | AuthSetting) {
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
          Name: dialog.componentInstance.Merchant.get('Name').value,
          Company: dialog.componentInstance.Merchant.get('Company').value,
          CompanyEng: dialog.componentInstance.Merchant.get('CompanyEng').value,
          AgreementNumber: dialog.componentInstance.Merchant.get('AgreementNumber').value,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value.toJSON(),
          INN: dialog.componentInstance.Merchant.get('INN').value,
          OKPP: dialog.componentInstance.Merchant.get('OKPP').value,
          OGRN: dialog.componentInstance.Merchant.get('OGRN').value,
          License: dialog.componentInstance.Merchant.get('License').value,
          DirectorName: dialog.componentInstance.Merchant.get('DirectorName').value,
          DirectorSurname: dialog.componentInstance.Merchant.get('DirectorSurname').value,
          Phone: dialog.componentInstance.Merchant.get('Phone').value,
          Email: dialog.componentInstance.Merchant.get('Email').value
        } as Merchant;
        this.admin.createMerchant(NewMerchant).then(() => {
          // resolve.Merchant.Created = new Date(resolve.Merchant.Created).toLocaleString('RU');
          // resolve.Merchant.Updated = new Date(resolve.Merchant.Updated).toLocaleString('RU');
          // resolve.Merchant.TicketSource = new MatTableDataSource<Ticket>([]);
          // resolve.Merchant.WebsiteSource = new MatTableDataSource<Auth>([]);
          // resolve.Operator.Updated = new Date(resolve.Operator.Updated).toLocaleString('RU');
          // resolve.Operator.Updated = new Date(resolve.Operator.Updated).toLocaleString('RU');
          // resolve.Merchant.OperatorSource = new MatTableDataSource<Operator>([resolve.Operator]);
          // this.MERCHANTS.push(resolve.Merchant);
          // this.MERCHANTS.sort((a, b) => {
          //   if (a.Id > b.Id) {
          //     return -1;
          //   }
          //   if (a.Id < b.Id) {
          //     return 1;
          //   }
          // });
          // this.dataSource = new MatTableDataSource<Merchant>(this.MERCHANTS);
          // this.merchantChangeActivity(resolve.Merchant);
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  cloneWebsite(merchant: Merchant, auth: Auth) {
    const dialogRef = this.dialog.open(CloneSettingsFeesDialogComponent, {
      data: {
        MercId: merchant.Id,
        AuthId: auth.AuthId
      },
      width: '80%',
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.app.say('primary', `Create ${result.Settings.length} new Settings, Added ${result.Fees.length} new Fees`, 100, null, null, 'OK');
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
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value,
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

  addSetting(website: Auth) {
    const dialogRef = this.dialog.open(AddSettingsDialogComponent, {
      data: {
        MercId: website.MercId,
        AuthId: website.AuthId
      },
      width: '40%',
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog'
    });
    dialogRef.afterClosed().subscribe(settings => {
      if (settings) {
        settings = settings.map(x => ({
          ...x,
          Updated: new Date(x.Updated).toLocaleString('RU'),
          RateSource: new MatTableDataSource<Rate>([])
        }));
        const oldSettings = website.SettingSource.data ? website.SettingSource.data : [];
        website.SettingSource = new MatTableDataSource<AuthSetting>([...oldSettings, ...settings]);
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
          dialog.componentInstance.ChannelTypes = relatedData.ChannelTypes;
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
              Channel: dialog.componentInstance.Limit.get('Channel').value ? dialog.componentInstance.Limit.get('Channel').value : null,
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
      dialog.componentInstance.Merchant.get('AgreementDate').setValue(merchant.AgreementDate);
      dialog.componentInstance.Merchant.get('INN').setValue(merchant.INN);
      dialog.componentInstance.Merchant.get('OKPP').setValue(merchant.OKPP);
      dialog.componentInstance.Merchant.get('OGRN').setValue(merchant.OGRN);
      dialog.componentInstance.Merchant.get('License').setValue(merchant.License);
      dialog.componentInstance.Merchant.get('DirectorName').setValue(merchant.DirectorName);
      dialog.componentInstance.Merchant.get('DirectorSurname').setValue(merchant.DirectorSurname);
      dialog.componentInstance.Merchant.get('Phone').setValue(merchant.Phone);
      dialog.componentInstance.Merchant.get('Email').setValue(merchant.Email);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateMerchant = {
          Id: merchant.Id,
          AdminId: merchant.AdminId,
          Name: dialog.componentInstance.Merchant.get('Name').value,
          Company: dialog.componentInstance.Merchant.get('Company').value,
          CompanyEng: dialog.componentInstance.Merchant.get('CompanyEng').value,
          AgreementNumber: dialog.componentInstance.Merchant.get('AgreementNumber').value,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value,
          INN: dialog.componentInstance.Merchant.get('INN').value,
          OKPP: dialog.componentInstance.Merchant.get('OKPP').value,
          OGRN: dialog.componentInstance.Merchant.get('OGRN').value,
          License: dialog.componentInstance.Merchant.get('License').value,
          DirectorName: dialog.componentInstance.Merchant.get('DirectorName').value,
          DirectorSurname: dialog.componentInstance.Merchant.get('DirectorSurname').value,
          Phone: dialog.componentInstance.Merchant.get('Phone').value,
          Email: dialog.componentInstance.Merchant.get('Email').value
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
      dialog.componentInstance.User.get('FailedUrl').setValue(website.FailedUrl);
      dialog.componentInstance.User.get('SuccessUrl').setValue(website.SuccessUrl);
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
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value,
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

  updateSetting(merchant: Merchant, setting: AuthSetting) {
    this.admin.getSettingRelatedData(merchant.Id).then(relatedData => {
      const dialog = this.app.dialogue('Settings', 'edit_note',
        'Edit setting', null, null, {
          edit: false,
          width: '40%',
          maxHeight: '600px',
          Submit: 'Save',
          SettingRate: false
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.ChannelTypes = relatedData.ChannelTypes;
        dialog.componentInstance.PaymentsSystems = relatedData.PaymentSystems;
        dialog.componentInstance.OperationTypes = relatedData.OperationTypes;
        dialog.componentInstance.FeeTypes = relatedData.FeeTypes;
        dialog.componentInstance.TerminalsAccess = relatedData.TerminalAccesses;
        dialog.componentInstance.AvailableTerminals = relatedData.TerminalAccesses;
        let Gate = [];
        let Currency = [];
        relatedData.TerminalAccesses.forEach((terminal: Terminal) => {
          if (Gate.indexOf(terminal.Gate) === -1) {
            Gate.push(terminal.Gate);
          }
          if (Currency.indexOf(terminal.Currency) === -1) {
            Currency.push(terminal.Currency);
          }
        });
        dialog.componentInstance.Gate = Gate;
        dialog.componentInstance.Currency = Currency;
        dialog.componentInstance.Settings.get('AuthId').setValue(setting.AuthId);
        dialog.componentInstance.Settings.get('AuthId').disable();
        dialog.componentInstance.Settings.get('Mps').setValue(setting.Mps);
        dialog.componentInstance.Settings.get('Channel').setValue(setting.Channel);
        dialog.componentInstance.Settings.get('OperType').setValue(setting.OperType);
        dialog.componentInstance.Settings.get('Currency').setValue(setting.Currency);
        dialog.componentInstance.Settings.get('Gate').setValue(setting.Gate);
        dialog.componentInstance.Settings.get('TerminalAccessId').setValue(setting.TerminalAccessId);
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const updateSetting = {
            Id: setting.Id,
            AuthId: dialog.componentInstance.Settings.get('AuthId').value,
            Mps: dialog.componentInstance.Settings.get('Mps').value,
            Channel: dialog.componentInstance.Settings.get('Channel').value,
            OperType: dialog.componentInstance.Settings.get('OperType').value,
            Currency: dialog.componentInstance.Settings.get('Currency').value,
            Gate: dialog.componentInstance.Settings.get('Gate').value,
            TerminalAccessId: dialog.componentInstance.Settings.get('TerminalAccessId').value,
          };
          this.admin.updateSetting(updateSetting).then(resolve => {
            resolve.Created = new Date(resolve.Created).toLocaleString('RU');
            resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
            Object.assign(setting, resolve);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          });
        }
      });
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

  settingMassChangeActivity(settings: AuthSetting[], enabled: boolean) {
    let i = 0;
    settings.forEach((item) => {
      if (item.Enabled === enabled) {
        i++;
        setTimeout(() => {
          this.settingChangeActivity(item);
        }, i * 100);
      }
    });
  }

  settingChangeActivity(setting: AuthSetting) {
    const enabled = setting.Enabled;
    this.admin.settingChangeActivity(setting.Id).then(resolve => {
      setting.Enabled = resolve.Enabled;
    }).catch(reject => {
      setting.Enabled = enabled;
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
      this.expandedMerchant.expandedSetting = null;
      this.expandedMerchant.expandedTransaction = null;
      this.expandedMerchant.expandedRate = null;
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
    if (this.expandedMerchant.expandedWebsite && this.expandedMerchant.expandedWebsite !== website) {
      this.expandedMerchant.expandedSetting = null;
      this.expandedMerchant.expandedRate = null;
    }
    this.expandedMerchant.expandedWebsite = website;
    if (website) {
      setTimeout(() => {
        if (this.settingPaginator) {
          this.settingPageSize = this.settingPaginator.pageSize;
          this.app.setStorage('SettingPageSize', this.settingPaginator.pageSize);
        }
        this.expandedMerchant.expandedWebsite.SettingSource.paginator = this.settingPaginator;
      }, 100);
    }
  }

  expandTransaction(transactions: Transaction | null) {
    // if (this.expandedMerchant.expandedTransaction && this.expandedMerchant.expandedTransaction !== transactions) {
    //   this.expandedMerchant.expandedTransaction = null;
    // }
    this.expandedMerchant.expandedTransaction = transactions;
  }

  expandRate(rate: Rate | null) {
    this.expandedMerchant.expandedRate = rate;
  }

  // region Rates

  getRates(setting?: AuthSetting, mercId?: number) {
    if (setting) {
      this.admin.getIndividualRates(setting, mercId).then(rates => {
        rates.forEach(rate => {
          rate.BeginDate = new Date(rate.BeginDate).toLocaleDateString();
          rate.EndDate = new Date(rate.EndDate).toLocaleDateString();
        });
        setting.RateSource = new MatTableDataSource<Rate>(rates);
        this.expandedMerchant.expandedSetting = setting;
      });
    } else {
      this.expandedMerchant.expandedSetting = null;
    }
  }

  addRate(merchant: Merchant, setting: AuthSetting) {
    this.admin.getSettingRelatedData(merchant.Id).then(relatedData => {
      const dialog = this.app.dialogue('FeeRate', 'show_chart',
        'Create Rate for Setting ' + setting.Id, null, null, {
          edit: false,
          width: '40%',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.FeeTypes = relatedData.FeeTypes;
        dialog.componentInstance.Currencies = relatedData.Currencies;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const {Name, Rate: {BeginDate, EndDate, Currency}, RateData} = dialog.componentInstance.FeeRate.value;
          const NewRate = {
            Name: Name,
            BeginDate: BeginDate ? BeginDate.toJSON() : new Date().toJSON(),
            EndDate: EndDate ? EndDate.value.toJSON() : null,
            Currency: Currency,
            Data: RateData
          };
          NewRate.Data.forEach(data => {
            if (!data.RightAmount) {
              data.RightOperator = null;
            }
          });
          this.admin.createIndividualRate(NewRate, setting, merchant.Id).then(() => {
            this.getRates(setting, merchant.Id);
          }).catch(() => {
          });
        }
      });
    });
  }

  formatRange(leftAmount?: string, leftOperator?: string, rightOperator?: string, rightAmount?: string) {
    return !leftAmount && !leftOperator && !rightOperator && !rightAmount ? '-' : `${leftAmount ?? ''} ${leftOperator} X ${rightOperator} ${rightAmount ?? ''}`;
  }

  activeRate(fee: Rate): boolean {
    const beginDate = new Date(fee.BeginDate);
    const now = new Date(this.ws.serverTime);
    return beginDate.getTime() > now.getTime();
  }

  addRates(merchant: Merchant, website: Auth) {
    const dialogRef = this.dialog.open(AddRatesDialogComponent, {
      data: {
        MercId: merchant.Id,
        AuthId: website.AuthId,
        Settings: website.SettingSource.data
      },
      width: '40%',
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog'
    });
    dialogRef.afterClosed().subscribe(rates => {
      if (rates) {
        this.app.say('primary', `Added ${rates.length} rates`, 100, null, null, 'OK');
        if (merchant.expandedSetting) {
          this.getRates(merchant.expandedSetting, merchant.Id);
        }
      }
    });
  }

  deleteRate(rate: Rate) {
    this.admin.deleteRate(rate.Id).then(() => {
      this.getRates(this.expandedMerchant.expandedSetting);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  // endregion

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
          merchant.AgreementDate = new Date(merchant.AgreementDate).toLocaleString('RU');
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
          website.SettingSource = new MatTableDataSource<AuthSetting>([]);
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
      this.admin.sendFile(fileId, this.files).then(() => {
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
      }).catch(error => {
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

  getTransactions(merchant: Merchant) {
    const DataBase = this.TransactionsFilter.get('DataBase').value;
    const Type = this.TransactionsFilter.get('Type').value;
    const Count = Number(this.TransactionsFilter.get('Count').value);
    const website = this.TransactionsFilter.get('Website').value !== 'All' ? this.TransactionsFilter.get('Website').value : null;
    const timeZone = -this.TransactionsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.TransactionsDate.get('start').value.getFullYear(), this.TransactionsDate.get('start').value.getMonth(), this.TransactionsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.TransactionsDate.get('end').value.getFullYear(), this.TransactionsDate.get('end').value.getMonth(), this.TransactionsDate.get('end').value.getDate(), timeZone).toJSON();
    const Filter = {};
    this.TransactionsFilter.get('MaskCard').value ? Filter['MaskCard'] = this.TransactionsFilter.get('MaskCard').value : null;
    this.TransactionsFilter.get('TransactionId').value ? Filter['TransactionId'] = this.TransactionsFilter.get('TransactionId').value : null;
    this.TransactionsFilter.get('OrderId').value ? Filter['OrderId'] = this.TransactionsFilter.get('OrderId').value : null;
    this.TransactionsFilter.get('Amount').value ? Filter['Amount'] = this.TransactionsFilter.get('Amount').value : null;
    this.TransactionsFilter.get('Currency').value ? Filter['Currency'] = this.TransactionsFilter.get('Currency').value : null;
    this.TransactionsFilter.get('OperationType').value ? Filter['OperationType'] = this.TransactionsFilter.get('OperationType').value : null;
    this.TransactionsFilter.get('State').value ? Filter['State'] = this.TransactionsFilter.get('State').value : null;

    if (DataBase === 'FrontPay') {
      this.admin.getOrdersActivities(merchant.Id, DateFrom, DateTo, Type, Count, {Website: website, ...Filter}).then(result => {
        this.updateTransaction(result);
        merchant.TransactionSource = new MatTableDataSource<Transaction>(result);
        this.app.say('accent', 'Received ' + result.length + ' Transactions');
      });
    } else {
      this.admin.getOrderList(merchant.Id, DateFrom, DateTo, Type, Count, {Website: website, ...Filter}).then(result => {
        this.updateTransaction(result);
        merchant.TransactionSource = new MatTableDataSource<Transaction>(result);
        this.app.say('accent', 'Received ' + result.length + ' Transactions');
      });
    }
  }

  updateTransaction(transactions: Transaction[]) {
    transactions.forEach(item => {
      item['TableDateTime'] = item.DateTime ? new Date(item.DateTime) : '';
      item['TableUpdateDateTime'] = item.UpdateDateTime ? new Date(item.UpdateDateTime) : '';
      item['TableExecDateTime'] = item.ExecDateTime ? new Date(item.ExecDateTime) : '';
      item.DateTime = new Date(item.DateTime).toLocaleString('RU');
      item.UpdateDateTime = new Date(item.UpdateDateTime).toLocaleString('RU');
      item.ExecDateTime = new Date(item.ExecDateTime).toLocaleString('RU');
      item.AdditionalInfo = JSON.stringify(item.AdditionalInfo, null, 2);
      if (item.Eci === '00' || item.Eci === '07') {
        item.Eci = 'No';
      } else if (item.Eci === '01' || item.Eci === '06') {
        item.Eci = 'Fail';
      } else if (item.Eci === '02' || item.Eci === '05') {
        item.Eci = 'Yes';
      } else {
        item.Eci = null;
      }
      if (item.Amount) {
        item.Amount.Value = item.Amount.Value ? (item.Amount.Value / Math.pow(10, item.Amount.MinorUnits)).toFixed(2) : null;
      }
      if (item.TotalFee) {
        item.TotalFee.Value = item.TotalFee.Value ? (item.TotalFee.Value / Math.pow(10, item.TotalFee.MinorUnits)).toFixed(2) : null;
        item.FixFee = item.TotalFee.Fix;
        item.PercentFee = item.TotalFee.Rate;
      }
      if (item.RollingReserve) {
        item.RollingReserve.Value = item.RollingReserve.Value ? (item.RollingReserve.Value / Math.pow(10, item.RollingReserve.MinorUnits)).toFixed(2) : null;
      }
    });
  }

  // endregion

  // region PaymentRoutes

  getRouteList(merchant: Merchant) {
    const filter = this.PaymentRoutesFilter.value;
    filter.MercIdList = [merchant.Id];
    this.references.getCurrencies(true)
      .then(result => {
        this.Currencies = result;
        this.references.getPaymentSystemType(true)
          .then(result => {
            this.PaymentSystems = result;
            this.admin.getCountries(true)
              .then(result => {
                this.Countries = result;
                this.admin.getPaymentRoutes(filter).then(result => {
                  result.forEach(route => {
                    this.updateRoute(merchant, route);
                  });
                  merchant.RouteSource = new MatTableDataSource<PaymentRoute>(result);
                  merchant.RouteSource.paginator = this.routePaginator;
                  this.updateRoutesView(merchant);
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
  }

  updateRoutesView(merchant: Merchant) {
    let PaymentRoutes = merchant.RouteSource.data;
    PaymentRoutes = this.app.MultipleSort(PaymentRoutes, [
      {name: 'MercId', direction: 'desc'},
      {name: 'Website', direction: 'asc', subName: 'Id'},
      {name: 'PaymentSystem', direction: 'asc'},
      {name: 'Currency', direction: 'asc'},
      {name: 'Priority', direction: 'desc'}]);
    PaymentRoutes.forEach(route => {
      PaymentRoutes.forEach(item => {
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
    merchant.RouteSource = new MatTableDataSource<PaymentRoute>(PaymentRoutes);
    merchant.RouteSource.paginator = this.routePaginator;
  }

  updateRoute(merchant: Merchant, route: PaymentRoute) {
    this.Countries.forEach(country => {
      route.Countries.forEach((item, i) => {
        if (country.Alpha3 === item) {
          route.Countries.splice(i, 1);
          route.Countries.push(country.Name);
        }
      });
    });
    route.MercName = merchant.Name;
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

  setRoutPriority(merchant: Merchant, route: PaymentRoute, direction: 'Up' | 'Down') {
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
      merchant.RouteSource.data.forEach(item => {
        if (item.Id !== result.Id) {
          item.Conflict = false;
        }
      });
      this.updateRoutesView(merchant);
    }).catch(() => {
      route.Priority = priority;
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
  }

  RoutesCardView(select) {
    this.expandedMerchant.expandedRoute = select.value;
    this.app.setStorage('RouteCardView', select.value);
    setTimeout(() => {
      this.updateRoutesView(this.expandedMerchant);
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
        dialog.componentInstance.AvailableProviders = availableProviders;
        dialog.componentInstance.ProvidersAccess = result.ProviderAccesses;
        dialog.componentInstance.GateTypes = result.GateTypes;
      });
    });
  }

  // endregion

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.dataSource.data = this.MERCHANTS;
    this.dataSource.data = this.dataSource.data.filter(merchant => merchant[this.FilterBy].toString().toLowerCase().includes(filterValue));
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: AuthSetting, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any> Object).values(data);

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
    const registry = [];
    merchant.TransactionSource.data.forEach(item => {
      const transaction = {
        ...item, ...{
          Amount: item.Amount.Value * Math.pow(10, item.Amount.MinorUnits),
          AmountCurrency: item.Amount.Currency,
          AmountMinorUnits: item.Amount.MinorUnits,
          TotalFee: item.TotalFee.Value * Math.pow(10, item.TotalFee.MinorUnits),
          TotalFeeCurrency: item.TotalFee.Currency,
          TotalFeeMinorUnits: item.TotalFee.MinorUnits,
          RollingReserve: item.RollingReserve.Value * Math.pow(10, item.RollingReserve.MinorUnits),
          RollingReserveCurrency: item.RollingReserve.Currency,
          RollingReserveMinorUnits: item.RollingReserve.MinorUnits,
          DateTime: item['TableDateTime'],
          ExecDateTime: item['TableUpdateDateTime'],
          UpdateDateTime: item['TableExecDateTime']
        }
      };
      delete transaction.AdditionalInfo;
      delete transaction['TableDateTime'];
      delete transaction['TableUpdateDateTime'];
      delete transaction['TableExecDateTime'];
      registry.push(transaction);
    });
    this.app.exportAsExcelFile(registry, 'Transactions_Merchant_' + merchant.Id);
  }

  ngOnDestroy() {
    if (this.eventSub) {
      this.eventSub.unsubscribe();
    }
  }
}


