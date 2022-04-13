import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {Account, AccountingType, AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatSort, Sort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ReferencesService} from '../../../../_services/references/references.service';
import {MatTabGroup} from '@angular/material/tabs';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-accounts',
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.scss']
})
export class AccountsComponent implements AfterViewInit {
  displayedColumns: string[] = ['AccountId', 'AccountType', 'MercId', 'Name', 'Currency', 'RestAmount', 'ExecutiveAmount', 'Action'];
  dataSource = new MatTableDataSource<Account>(this.admin.GATEWAY_ACCOUNTS_DATA);

  AccountTypes: AccountingType[];
  IncludeDisabled: boolean = true;
  CurrentType: string;
  CurrentTab: number;
  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  @ViewChild(MatSort) sort: MatSort;

  @ViewChild('TabGroup', {static: false}) TabGroup: MatTabGroup;
  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'accounts';
    this.app.getStorage('AccountPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledAccounts').then(result => {
      this.IncludeDisabled = result === 'true';
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('AccountPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  sortData(sort: Sort) {
    this.sort.active = sort.active;
    this.sort.direction = sort.direction;
    if (sort.active === 'RestAmount') {
      this.dataSource.data.forEach(item => {
        item.RestAmount = item.RestAmount.replaceAll(',', '') * Math.pow(10, item.MinorUnits ? item.MinorUnits : 0);
      });
    }
    if (sort.active === 'ExecutiveAmount') {
      this.dataSource.data.forEach(item => {
        item.ExecutiveAmount = item.ExecutiveAmount.replaceAll(',', '') * Math.pow(10, item.MinorUnits ? item.MinorUnits : 0);
      });
    }
    this.dataSource.sort = this.sort;
    setTimeout(() => {
      if (sort.active === 'RestAmount') {
        this.dataSource.data.forEach(item => {
          item.RestAmount = item.RestAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0);
          item.RestAmount = this.app.AmountFormatter(item.Currency).format(item.RestAmount);
        });
      }
      if (sort.active === 'ExecutiveAmount') {
        this.dataSource.data.forEach(item => {
          item.ExecutiveAmount = item.ExecutiveAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0);
          item.ExecutiveAmount = this.app.AmountFormatter(item.Currency).format(item.ExecutiveAmount);
        });
      }
    });

  }

  ngAfterViewInit() {
    this.app.navigate('home/finance/accounts');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAccountTypes();
        clearInterval(interval);
      }
    }, 100);
  }

  getAccountTypes() {
    this.message = 'Getting Accounts...';
    this.admin.getAccountingTypes()
      .then(resolve => {
        resolve.sort((a, b) => {
          if (a.AccountingTypeId < b.AccountingTypeId) {
            return -1;
          }
        });
        resolve.sort(a => {
          if (a.Name === 'processing') {
            return -1;
          }
        });
        this.AccountTypes = resolve;
      })
      .catch(() => {
      });
  }

  // addAccountingType() {
  //   const dialog = this.app.dialogue('InputRequestTow', 'create_new_folder', 'Add New Accounting Type', null, null,
  //     {InputOne: 'Name', InputTow: 'Description'});
  //   dialog.afterClosed().subscribe(() => {
  //     if (dialog.componentInstance.Submit) {
  //       const NewType = {
  //         Name: dialog.componentInstance.InputRequestTow.get('InputOne').value.toLowerCase(),
  //         Description: dialog.componentInstance.InputRequestTow.get('InputTow').value
  //       };
  //       this.admin.addAccountingType(NewType).then(result => {
  //         this.blockAccountType(result);
  //         this.AccountTypes.push(result);
  //       });
  //     }
  //   });
  // }

  selectTab(Event, Type: string) {
    switch (Type) {
      // case '': {
      //   this.TabGroup.selectedIndex = this.CurrentTab;
      //   this.addAccountingType();
      //   break;
      // }
      default : {
        if (this.CurrentType !== Type) {
          this.CurrentType = Type;
          this.CurrentTab = Event.index;
          this.getAccountsByType(Type);
        }
        break;
      }
    }
  }

  getAccountsByType(Type: string) {
    this.message = 'Getting Accounts...';
    this.admin.GATEWAY_ACCOUNTS_DATA = [];
    this.dataSource = new MatTableDataSource<Account>(this.admin.GATEWAY_ACCOUNTS_DATA);
    this.admin.getAccountsByType(Type, this.IncludeDisabled)
      .then(result => {
        result.forEach(item => {
            item.RestAmount = this.app.AmountFormatter(item.Currency).format(item.RestAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            item.ExecutiveAmount = this.app.AmountFormatter(item.Currency).format(item.ExecutiveAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
        });
        result.sort((a, b) => {
          if (a.AccountId > b.AccountId) {
            return -1;
          }
          if (a.AccountId < b.AccountId) {
            return 1;
          }
        });
        this.admin.GATEWAY_ACCOUNTS_DATA = result;
        this.dataSource = new MatTableDataSource<Account>(this.admin.GATEWAY_ACCOUNTS_DATA);
        this.message = null;
      })
      .catch(() => {
      });
  }

  addAccount(Account?: Account) {
    this.admin.getMerchants()
      .then(Merchants => {
        this.references.getGateType()
          .then(Gates => {
            this.references.getCurrencies()
              .then(Currencies => {
                const dialog = this.app.dialogue('Account', 'add_circle',
                  'Create ' + this.CurrentType + ' Account', null, null, {
                    edit: false,
                    width: '40%',
                    Submit: 'Create'
                  });
                dialog.afterOpened().subscribe(() => {
                  dialog.componentInstance.Merchants = Merchants;
                  dialog.componentInstance.Currencies = Currencies;
                  dialog.componentInstance.GateTypes = Gates;
                  if (Account) {
                    dialog.componentInstance.Account.get('Name').setValue(Account.Name);
                    dialog.componentInstance.Account.get('AccountType').setValue(Account.AccountType);
                    dialog.componentInstance.Account.get('Currency').setValue(Account.Currency);
                    dialog.componentInstance.Account.get('MercId').setValue(Account.MercId);
                    // dialog.componentInstance.Account.get('Gate').setValue(Account.Attribute.Gate);
                    dialog.componentInstance.Account.get('RestAmount').setValue(Account.RestAmount / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0));
                    dialog.componentInstance.Account.get('ExecutiveAmount').setValue(Account.ExecutiveAmount / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0));
                    dialog.componentInstance.Account.get('Acquiring').setValue(Account.Acquiring);
                    dialog.componentInstance.Account.get('Payouts').setValue(Account.Payouts);
                    dialog.componentInstance.Account.get('WireTransfers').setValue(Account.WireTransfers);
                    // dialog.componentInstance.Setting = JSON.stringify(Account.Attribute, null, 2);
                  }
                });
                dialog.afterClosed().subscribe(() => {
                  if (dialog.componentInstance.Submit) {
                    const NewAccount = {
                      AccountingType: this.CurrentType,
                      Name: dialog.componentInstance.Account.get('Name').value,
                      AccountType: dialog.componentInstance.Account.get('AccountType').value,
                      Currency: dialog.componentInstance.Account.get('Currency').value,
                      RestAmount: dialog.componentInstance.Account.get('RestAmount').value,
                      ExecutiveAmount: dialog.componentInstance.Account.get('ExecutiveAmount').value,
                      MercId: dialog.componentInstance.Account.get('MercId').value,
                      Gate: dialog.componentInstance.Account.get('Gate').value,
                      Acquiring: dialog.componentInstance.Account.get('Acquiring').value,
                      Payouts: dialog.componentInstance.Account.get('Payouts').value,
                      WireTransfers: dialog.componentInstance.Account.get('WireTransfers').value,
                      // Attribute: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}'),
                      Enabled: true
                    } as Account;
                    // NewAccount.Attribute['MercId'] = dialog.componentInstance.Account.get('MercId').value;
                    // NewAccount.Attribute['Gate'] = dialog.componentInstance.Account.get('Gate').value;
                    // NewAccount.Attribute['Acquiring'] = dialog.componentInstance.Account.get('Acquiring').value;
                    // NewAccount.Attribute['Payouts'] = dialog.componentInstance.Account.get('Payouts').value;
                    // NewAccount.Attribute['WireTransfers'] = dialog.componentInstance.Account.get('WireTransfers').value;
                    Currencies.forEach(item => {
                      if (item.Code === NewAccount.Currency) {
                        NewAccount.MinorUnits = item.MinorUnits;
                        NewAccount.RestAmount = NewAccount.RestAmount * Math.pow(10, item.MinorUnits);
                        NewAccount.ExecutiveAmount = NewAccount.ExecutiveAmount * Math.pow(10, item.MinorUnits);
                      }
                    });
                    let canCreate = true;
                    this.admin.GATEWAY_ACCOUNTS_DATA.forEach(account => {
                      if (NewAccount.Name === account.Name) {
                        canCreate = false;
                      }
                    });
                    if (canCreate) {
                      this.admin.addAccount(NewAccount).then(result => {
                          result.RestAmount = this.app.AmountFormatter(result.Currency).format(result.RestAmount / Math.pow(10, result.MinorUnits ? result.MinorUnits : 0));
                          result.ExecutiveAmount = this.app.AmountFormatter(result.Currency).format(result.ExecutiveAmount / Math.pow(10, result.MinorUnits ? result.MinorUnits : 0));
                        this.admin.GATEWAY_ACCOUNTS_DATA.push(result);
                        this.admin.GATEWAY_ACCOUNTS_DATA.sort((a, b) => {
                          if (a.AccountId > b.AccountId) {
                            return -1;
                          }
                          if (a.AccountId < b.AccountId) {
                            return 1;
                          }
                        });
                        this.dataSource = new MatTableDataSource<Account>(this.admin.GATEWAY_ACCOUNTS_DATA);
                        this.dataSource.sort = this.sort;
                        this.message = null;
                      });
                    } else {
                      this.addAccount(NewAccount);
                      this.app.say('warn', 'Error: Account already exists');
                    }
                  }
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

  updateAccount(Account: Account) {
    this.admin.getMerchants().then(Merchants => {
      this.references.getGateType().then(Gates => {
        this.references.getCurrencies().then(Currencies => {
          const dialog = this.app.dialogue('Account', 'edit_note',
            'Edit Account', null, null, {
              edit: true,
              width: '40%',
              Submit: 'Save'
            });
          dialog.afterOpened().subscribe(() => {
            dialog.componentInstance.Merchants = Merchants;
            dialog.componentInstance.Currencies = Currencies;
            dialog.componentInstance.GateTypes = Gates;
            dialog.componentInstance.Account.get('Name').setValue(Account.Name);
            dialog.componentInstance.Account.get('AccountType').setValue(Account.AccountType);
            dialog.componentInstance.Account.get('AccountType').disable();
            dialog.componentInstance.Account.get('Currency').setValue(Account.Currency);
            dialog.componentInstance.Account.get('Currency').disable();
            dialog.componentInstance.Account.get('MercId').setValue(Account.MercId);
            dialog.componentInstance.Account.get('MercId').disable();
            dialog.componentInstance.Account.get('Gate').setValue(Account.Gate);
            dialog.componentInstance.Account.get('Gate').disable();
            dialog.componentInstance.Account.get('Acquiring').setValue(Account.Acquiring );
            dialog.componentInstance.Account.get('Payouts').setValue(Account.Payouts);
            dialog.componentInstance.Account.get('WireTransfers').setValue(Account.WireTransfers);
          });
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              Account.Name = dialog.componentInstance.Account.get('Name').value;
              Account.AccountType = dialog.componentInstance.Account.get('AccountType').value;
              Account.Currency = dialog.componentInstance.Account.get('Currency').value;
              Account.MercId = dialog.componentInstance.Account.get('MercId').value;
              Account.Gate = dialog.componentInstance.Account.get('Gate').value;
              Account.Acquiring = dialog.componentInstance.Account.get('Acquiring').value;
              Account.Payouts = dialog.componentInstance.Account.get('Payouts').value;
              Account.WireTransfers = dialog.componentInstance.Account.get('WireTransfers').value;
              Currencies.forEach(item => {
                if (item.Code === Account.Currency) {
                  Account.MinorUnits = item.MinorUnits;
                }
              });
              this.admin.updateAccount(Account).then(result => {
                this.admin.GATEWAY_ACCOUNTS_DATA.forEach(item => {
                  if (result.AccountId === item.AccountId) {
                    result.RestAmount = this.app.AmountFormatter(result.Currency).format(result.RestAmount / Math.pow(10, result.MinorUnits ? result.MinorUnits : 0));
                    result.ExecutiveAmount = this.app.AmountFormatter(result.Currency).format(result.ExecutiveAmount / Math.pow(10, result.MinorUnits ? result.MinorUnits : 0));
                    Object.assign(item, result);
                  }
                });
                this.dataSource = new MatTableDataSource<Account>(this.admin.GATEWAY_ACCOUNTS_DATA);
                this.dataSource.sort = this.sort;
                this.message = null;
              }).catch(() => {
                this.updateAccount(Account);
              });
            }
          });
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  // blockAccountType(AccountingType: AccountingType) {
  //   const enabled = AccountingType.Enabled;
  //   this.admin.accountingTypeChangeActivity(AccountingType.AccountingTypeId).then(resolve => {
  //     AccountingType.Enabled = resolve.Enabled;
  //   }).catch(() => {
  //     AccountingType.Enabled = enabled;
  //   });
  // }

  blockAccount(Account: Account) {
    const enabled = Account.Enabled;
    this.admin.accountChangeActivity(Account.AccountId).then(resolve => {
      Account.Enabled = resolve.Enabled;
    }).catch(() => {
      Account.Enabled = enabled;
    });
  }

  accountRestAmount(Account: Account) {
    const dialog = this.app.dialogue('Balance', 'attach_money', 'Rest Balance for: ' + Account.Name, Account.AccountId,
      null, null);
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        // const MinorUnits = JSON.parse(Account.Attribute)['MinorUnits'];
        const Action = dialog.componentInstance.Balance.get('Action').value;
        const Amount = dialog.componentInstance.Balance.get('Amount').value * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
        const Direction = dialog.componentInstance.Balance.get('Direction').value;
        const Description = dialog.componentInstance.Balance.get('Description').value;
        switch (Action) {
          case 'Set' : {
            this.admin.setRestAmount(Account.AccountId, Amount, Description).then(() => {
              Account.RestAmount = Amount / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              Account.RestAmount = this.app.AmountFormatter(Account.Currency).format(Account.RestAmount);
            });
            break;
          }
          case 'Change' : {
            this.admin.changeRestAmount(Account.AccountId, Amount, Direction, Description).then(() => {
              if (Direction === 'C') {
                Account.RestAmount = ((Account.RestAmount.replaceAll(',', '') * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0)) + Amount) / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              } else {
                Account.RestAmount = ((Account.RestAmount.replaceAll(',', '') * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0)) - Amount) / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              }
              Account.RestAmount = this.app.AmountFormatter(Account.Currency).format(Account.RestAmount);
            });
            break;
          }
        }
      }
    });
  }

  accountExecutiveAmount(Account: Account) {
    const dialog = this.app.dialogue('Balance', 'money_off', 'Executive Balance for: ' + Account.Name, Account.AccountId,
      null, null);
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        // const MinorUnits = JSON.parse(Account.Attribute)['MinorUnits'];
        const Action = dialog.componentInstance.Balance.get('Action').value;
        const Amount = dialog.componentInstance.Balance.get('Amount').value * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
        const Direction = dialog.componentInstance.Balance.get('Direction').value;
        const Description = dialog.componentInstance.Balance.get('Description').value;
        switch (Action) {
          case 'Set' : {
            this.admin.setExecutiveAmount(Account.AccountId, Amount, Description).then(() => {
              Account.ExecutiveAmount = Amount / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              Account.ExecutiveAmount = this.app.AmountFormatter(Account.Currency).format(Account.ExecutiveAmount);
            });
            break;
          }
          case 'Change' : {
            this.admin.changeExecutiveAmount(Account.AccountId, Amount, Direction, Description).then(() => {
              if (Direction === 'C') {
                Account.ExecutiveAmount = ((Account.ExecutiveAmount.replaceAll(',', '') * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0)) + Amount) / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              } else {
                Account.ExecutiveAmount = ((Account.ExecutiveAmount.replaceAll(',', '') * Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0)) - Amount) / Math.pow(10, Account.MinorUnits ? Account.MinorUnits : 0);
              }
              Account.ExecutiveAmount = this.app.AmountFormatter(Account.Currency).format(Account.ExecutiveAmount);
            });
            break;
          }
        }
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
