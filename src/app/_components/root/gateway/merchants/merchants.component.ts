import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Auth, AuthSetting, Merchant, Operator, Rate, Terminal} from '../../../../_services/admin-area/admin-area.service';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';
import {NestedTreeControl} from '@angular/cdk/tree';
import {MatTree, MatTreeNestedDataSource} from '@angular/material/tree';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {FormControl, FormGroup} from '@angular/forms';

@Component({
  selector: 'app-merchants',
  templateUrl: './merchants.component.html',
  styleUrls: ['./merchants.component.scss']
})
export class MerchantsComponent implements OnInit, AfterViewInit {
  merchantTree;
  treeControl = new NestedTreeControl<any>(
    node => node.Children);
  treeDataSource = new MatTreeNestedDataSource<any>();
  AdditionalData: CodemirrorComponent;
  message: string;
  FilterBy = 'Name';

  @ViewChild('MerchantTree') tree: MatTree<any>;

  constructor(public app: AppService, public admin: AdminAreaService, private auth: AuthAdapterService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'merchants';
  }

  // @ViewChild('AdditionalData', {static: false}) set codeMirror(AdditionalData: CodemirrorComponent) {
  //   this.AdditionalData = AdditionalData;
  //   if (this.admin.UserDetail && this.AdditionalData) {
  //     // this.AdditionalData.codeMirror.setValue(this.admin.UserDetail.AdditionalData);
  //     this.AdditionalData = this.admin.UserDetail.AdditionalData.toString();
  //   }
  // }

  hasChild = (_: number, node: any) => !!node.Children && node.Children.length > 0;

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/merchants');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchantsTree();
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchantsTree() {
    this.message = 'Getting Merchants...';
    this.admin.MerchantDetail = null;
    this.admin.UserDetail = null;
    this.admin.getMerchantTree().then(result => {
      result.forEach(merchant => {
        merchant.Created = new Date(merchant.Created).toLocaleString();
        merchant.Updated = new Date(merchant.Updated).toLocaleString();
        if (merchant.Children) {
          merchant.Children.forEach(folder => {
            if (folder.Children) {
              folder.Children.sort((a, b) => {
                if (a.AuthId > b.AuthId) {
                  return 1;
                }
                if (a.AuthId < b.AuthId) {
                  return -1;
                }
              });
              folder.Children.forEach(item => {
                item.Created = new Date(item.Created).toLocaleString();
                item.Updated = new Date(item.Updated).toLocaleString();
                if (item.Children) {
                  item.Children.sort((a, b) => {
                    if (a.SettingId > b.SettingId) {
                      return 1;
                    }
                    if (a.SettingId < b.SettingId) {
                      return -1;
                    }
                  });
                  item.Children.forEach(child => {
                    child.Created = new Date(child.Created).toLocaleString();
                    child.Updated = new Date(child.Updated).toLocaleString();
                  });
                }
              });
            }
          });
        }
      });
      this.merchantTree = result;
      this.treeDataSource.data = this.merchantTree ? this.merchantTree : [];
      this.treeControl.dataNodes = this.merchantTree ? this.merchantTree : [];
      this.message = null;
    }).catch(reject => {
      this.message = null;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  // merchantAccountAccess(Merchant: Merchant) {
  //   this.admin.getAccountByMerchant(Merchant.MercId).then(allAccounts => {
  //     allAccounts.sort((a, b) => {
  //       if (a.AccountId > b.AccountId) {
  //         return 1;
  //       }
  //       if (a.AccountId < b.AccountId) {
  //         return -1;
  //       }
  //     });
  //     this.admin.getAccountAccesses(Merchant.MercId).then(accountAccess => {
  //       accountAccess.sort((a, b) => {
  //         if (a.AccountId > b.AccountId) {
  //           return 1;
  //         }
  //         if (a.AccountId < b.AccountId) {
  //           return -1;
  //         }
  //       });
  //       const dialog = this.app.dialogue('AccountAccess', 'credit_score',
  //         'Account Access', 'Merchant ID: ' + Merchant.MercId, null, {
  //           edit: false,
  //           width: '60%',
  //           height: '80%',
  //           disableClose: false,
  //           Submit: 'Confirm',
  //           MerchantId: Merchant.MercId
  //         });
  //       dialog.afterOpened().subscribe(() => {
  //         let availableAccounts = [];
  //         Object.assign(availableAccounts, allAccounts);
  //         accountAccess.forEach(access => {
  //           availableAccounts.forEach((account, i) => {
  //             if (account.Acc === access.Account) {
  //               availableAccounts.splice(i, 1);
  //             }
  //           });
  //         });
  //         dialog.componentInstance.AllAccounts = allAccounts;
  //         dialog.componentInstance.AvailableAccounts = availableAccounts;
  //         dialog.componentInstance.AccountsAccess = accountAccess;
  //       });
  //     });
  //   });
  // }

  merchantTerminalAccess(Merchant: Merchant) {
    this.admin.getTerminals().then(allTerminals => {
      allTerminals.sort((a, b) => {
        if (a.Gate > b.Gate) {
          return 1;
        }
        if (a.Gate < b.Gate) {
          return -1;
        }
      });
      this.admin.getTerminalAccesses(Merchant.MercId).then(terminalAccess => {
        terminalAccess.sort((a, b) => {
          if (a.TerminalAccessId > b.TerminalAccessId) {
            return 1;
          }
          if (a.TerminalAccessId < b.TerminalAccessId) {
            return -1;
          }
        });
        this.admin.getAccountByOwner(Merchant.MercId, false).then(accountAccess => {
          accountAccess.sort((a, b) => {
            if (a.AccountId > b.AccountId) {
              return 1;
            }
            if (a.AccountId < b.AccountId) {
              return -1;
            }
          });
          this.admin.getScanFraudGetByMerchant(Merchant.MercId).then(frauds => {
            const dialog = this.app.dialogue('TerminalAccess', 'engineering',
              'Terminal Access', 'Merchant ID: ' + Merchant.MercId, null, {
                edit: false,
                width: '60%',
                height: '80%',
                disableClose: false,
                Submit: 'Confirm',
                MerchantId: Merchant.MercId
              });
            dialog.afterOpened().subscribe(() => {
              let availableTerminals = [];
              Object.assign(availableTerminals, allTerminals);
              terminalAccess.forEach(access => {
                availableTerminals.forEach((terminal, i) => {
                  if (terminal.TerminalId === access.TerminalId) {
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
            });
          });
        });
      });
    });
  }

  getRoles(node) {
    this.auth.getRoles().then(allRoles => {
      allRoles.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return 1;
        }
        if (a.RoleId < b.RoleId) {
          return -1;
        }
      });
      this.auth.getAuthIdRoles(node.AuthId).then(activeRoles => {
        activeRoles.sort((a, b) => {
          if (a.RoleId > b.RoleId) {
            return 1;
          }
          if (a.RoleId < b.RoleId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityRoles', 'rule_folder',
          'Roles', 'Merchant ID: ' + node.MercId + ' Auth ID: ' + node.AuthId, null, {
            edit: false,
            width: '60%',
            height: '80%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: node.AuthId,
            MerchantId: node.MerchantId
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

  getPermissions(node) {
    this.auth.getPermissions().then(allPermissions => {
      allPermissions.sort((a, b) => {
        if (a.PermissionId > b.PermissionId) {
          return 1;
        }
        if (a.PermissionId < b.PermissionId) {
          return -1;
        }
      });
      this.auth.getAuthIdPermissions(node.AuthId).then(activePermissions => {
        activePermissions.sort((a, b) => {
          if (a.PermissionId > b.PermissionId) {
            return 1;
          }
          if (a.PermissionId < b.PermissionId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityPermissions', 'admin_panel_settings',
          'Permissions', 'Merchant ID: ' + node.MercId + ' Auth ID: ' + node.AuthId, null, {
            edit: false,
            width: '60%',
            height: '80%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: node.AuthId,
            MerchantId: node.MerchantId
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

  getRates(node) {
    if (!this.treeControl.isExpanded(node)) {
      this.admin.getRates(node.SettingId).then(rates => {
        if (rates.length > 0) {
          rates.forEach(rate => {
            rate.Entity = 'Rate';
            rate['TimeOfAction'] = new FormGroup({
              start: new FormControl(new Date(rate.DateBegin)),
              end: new FormControl(new Date(rate.DateEnd))
            });
            // if (rate.ParentId !== rate.RateId) {
            //   rates.forEach(parent => {
            //     if (rate.ParentId === parent.RateId) {
            //       if (!parent['Children']) {
            //         parent['Children'] = [];
            //       }
            //       parent['Children'].push(rate);
            //       counts.push(i);
            //     }
            //   });
            // }
          });
          node['Children'] = rates;
        } else {
          node['Children'] = [{
            FeeName: 'Rates Not Found',
            Entity: 'Rate'
          }];
        }
        this.updateTree();
        this.treeControl.expand(node);
      });
    }
  }

  addMerchant() {
    const dialog = this.app.dialogue('Merchant', 'add_circle',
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
        this.admin.createMerchant(NewMerchant).then(resolve => {
          resolve.Merchant.Created = new Date(resolve.Merchant.Created).toLocaleString();
          resolve.Merchant.Updated = new Date(resolve.Merchant.Updated).toLocaleString();
          resolve.Operator.Updated = new Date(resolve.Operator.Updated).toLocaleString();
          resolve.Operator.Updated = new Date(resolve.Operator.Updated).toLocaleString();
          resolve.Merchant['Entity'] = 'Merchant';
          resolve.Operator['Entity'] = 'Operator';
          resolve.Merchant['Children'] = [
            {
              Name: 'Auth',
              Entity: 'Folder',
              Children: []
            },
            {
              Name: 'Operators',
              Entity: 'Folder',
              Children: [resolve.Operator]
            }
          ];
          this.treeDataSource.data.push(resolve.Merchant);
          this.updateTree();
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  addAuth(node) {
    const dialog = this.app.dialogue('User', 'add_circle',
      'Create User', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('MercId').setValue(node.MercId);
      dialog.componentInstance.User.get('MercId').disable();
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewUser = {
          Name: dialog.componentInstance.User.get('Name').value,
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value,
          MercId: dialog.componentInstance.User.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
        } as Auth;
        this.admin.addAuth(NewUser).then(resolve => {
          resolve.Website.Created = new Date(resolve.Website.Created).toLocaleString();
          resolve.Website.Updated = new Date(resolve.Website.Updated).toLocaleString();
          // resolve.Website.AdditionalData = JSON.stringify(resolve.Website.AdditionalData, null, 2);
          resolve.Website['Entity'] = 'User';
          node.Children.push(resolve.Website);
          this.updateTree();
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  addSetting(node) {
    this.admin.getSettingRelatedData(node.MercId).then(relatedData => {
      const dialog = this.app.dialogue('Settings', 'settings_suggest',
        'Create Setting', null, null, {
          edit: false,
          width: '40%',
          maxHeight: '600px',
          Submit: 'Create',
          SettingRate: true
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.ChannelTypes = relatedData.ChannelTypes;
        dialog.componentInstance.PaymentsSystems = relatedData.PaymentsSysytems;
        dialog.componentInstance.TransactionTypes = relatedData.TransactionTypes;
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
        dialog.componentInstance.Settings.get('AuthId').setValue(node.AuthId);
        dialog.componentInstance.Settings.get('AuthId').disable();
        dialog.componentInstance.Settings.get('FeeName').setValue('TOTALFEE');
        dialog.componentInstance.Settings.get('FeeName').disable();
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewSetting = {
            Name: dialog.componentInstance.Settings.get('Name').value,
            AuthId: dialog.componentInstance.Settings.get('AuthId').value,
            Mps: dialog.componentInstance.Settings.get('Mps').value,
            Channel: dialog.componentInstance.Settings.get('Channel').value,
            OperType: dialog.componentInstance.Settings.get('OperType').value,
            Currency: dialog.componentInstance.Settings.get('Currency').value,
            Gate: dialog.componentInstance.Settings.get('Gate').value,
            TerminalAccessId: dialog.componentInstance.Settings.get('TerminalAccessId').value,
            Rates: [{
              DateBegin: new Date().toJSON(),
              Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
              FeeName: dialog.componentInstance.Settings.get('FeeName').value,
              Context: {
                Rate: Number(dialog.componentInstance.Settings.get('Rate').value),
                FixRate: Number(dialog.componentInstance.Settings.get('FixRate').value),
                FixSum: Number(dialog.componentInstance.Settings.get('FixSum').value),
                MaxSum: Number(dialog.componentInstance.Settings.get('MaxSum').value),
                MinSum: Number(dialog.componentInstance.Settings.get('MinSum').value)
              }
            }]
          };
          this.admin.createSetting(NewSetting).then(resolve => {
            resolve.Setting.Updated = new Date(resolve.Setting.Updated).toLocaleString();
            resolve.Setting['Entity'] = 'Setting';
            node.Children.push(resolve.Setting);
            this.updateTree();
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          });
        }
      });
    });
  }

  addOperator(node) {
    const dialog = this.app.dialogue('Operator', 'add_circle',
      'Create Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('MercId').setValue(node.MercId);
      dialog.componentInstance.Operator.get('MercId').disable();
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
        this.admin.createOperator(NewOperator).then(resolve => {
          resolve.Operator.Created = new Date(resolve.Operator.Created).toLocaleString();
          resolve.Operator.Updated = new Date(resolve.Operator.Updated).toLocaleString();
          resolve.Operator.AdditionalData = JSON.stringify(resolve.Operator.AdditionalData, null, 2);
          resolve.Operator['Entity'] = 'Operator';
          node.Children.push(resolve.Operator);
          this.updateTree();
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  addRate(node) {
    this.admin.getSettingRelatedData(node.MercId).then(relatedData => {
      const dialog = this.app.dialogue('Rate', 'add_eco',
        'Create Rate', null, null, {
          edit: false,
          width: '40%',
          maxHeight: '600px',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.FeeTypes = relatedData.FeeTypes;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewRate = {
            SettingId: node.SettingId,
            DateBegin: new Date().toJSON(),
            Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
            FeeName: dialog.componentInstance.Rate.get('FeeName').value,
            Context: {
              Rate: Number(dialog.componentInstance.Rate.get('Rate').value),
              FixRate: Number(dialog.componentInstance.Rate.get('FixRate').value),
              FixSum: Number(dialog.componentInstance.Rate.get('FixSum').value),
              MaxSum: Number(dialog.componentInstance.Rate.get('MaxSum').value),
              MinSum: Number(dialog.componentInstance.Rate.get('MinSum').value)
            }
          };
          this.admin.createRate(NewRate).then(resolve => {
            resolve['TimeOfAction'] = new FormGroup({
              start: new FormControl(new Date(resolve.DateBegin)),
              end: new FormControl(new Date(resolve.DateEnd))
            });
            resolve.Entity = 'Rate';
            node.Children.push(resolve);
            this.updateTree();
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          });
        }
      });
    });
  }

  updateMerchant(Merchant: Merchant) {
    const dialog = this.app.dialogue('Merchant', 'border_color',
      'Edit Merchant', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Merchant.get('Name').setValue(Merchant.Name);
      dialog.componentInstance.Merchant.get('Company').setValue(Merchant.Company);
      dialog.componentInstance.Merchant.get('CompanyEng').setValue(Merchant.CompanyEng);
      dialog.componentInstance.Merchant.get('AgreementNumber').setValue(Merchant.AgreementNumber);
      dialog.componentInstance.Merchant.get('AgreementDate').setValue(Merchant.AgreementDate);
      dialog.componentInstance.Merchant.get('INN').setValue(Merchant.INN);
      dialog.componentInstance.Merchant.get('OKPP').setValue(Merchant.OKPP);
      dialog.componentInstance.Merchant.get('OGRN').setValue(Merchant.OGRN);
      dialog.componentInstance.Merchant.get('License').setValue(Merchant.License);
      dialog.componentInstance.Merchant.get('DirectorName').setValue(Merchant.DirectorName);
      dialog.componentInstance.Merchant.get('DirectorSurname').setValue(Merchant.DirectorSurname);
      dialog.componentInstance.Merchant.get('Phone').setValue(Merchant.Phone);
      dialog.componentInstance.Merchant.get('Email').setValue(Merchant.Email);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateMerchant = {
          MercId: Merchant.MercId,
          AdminId: Merchant.AdminId,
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
        this.admin.updateMerchant(updateMerchant).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          Object.assign(Merchant, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateAuth(Auth: Auth) {
    const dialog = this.app.dialogue('User', 'border_color',
      'Edit User', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('Name').setValue(Auth.Name);
      dialog.componentInstance.User.get('FailedUrl').setValue(Auth.FailedUrl);
      dialog.componentInstance.User.get('SuccessUrl').setValue(Auth.SuccessUrl);
      dialog.componentInstance.User.get('AuthId').setValue(Auth.AuthId);
      dialog.componentInstance.User.get('AuthId').disable();
      dialog.componentInstance.User.get('MercId').setValue(Auth.MercId);
      dialog.componentInstance.User.get('MercId').disable();
      dialog.componentInstance.AdditionalData = JSON.stringify(Auth.AdditionalData, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateUser = {
          AuthId: Auth.AuthId,
          Name: dialog.componentInstance.User.get('Name').value,
          MercId: dialog.componentInstance.User.get('MercId').value,
          FailedUrl: dialog.componentInstance.User.get('FailedUrl').value,
          SuccessUrl: dialog.componentInstance.User.get('SuccessUrl').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData),
        } as Auth;
        this.admin.updateAuth(updateUser).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          // resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          Object.assign(Auth, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  expandAuth(Auth: Auth) {
    if (!this.treeControl.isExpanded(Auth)) {
      Auth['Children'].sort((a, b) => {
        return a.Gate.localeCompare(b.Gate) || b.Channel.localeCompare(a.Channel);
      });
      setTimeout(() => {
        this.updateTree();
      });
    }
  }

  updateSetting(Setting: AuthSetting) {
    this.admin.getSettingRelatedData(Setting.MercId).then(relatedData => {
      const dialog = this.app.dialogue('Settings', 'border_color',
        'Edit Setting', null, null, {
          edit: false,
          width: '40%',
          maxHeight: '600px',
          Submit: 'Save',
          SettingRate: false
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.ChannelTypes = relatedData.ChannelTypes;
        dialog.componentInstance.PaymentsSystems = relatedData.PaymentsSysytems;
        dialog.componentInstance.TransactionTypes = relatedData.TransactionTypes;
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
        dialog.componentInstance.Settings.get('Name').setValue(Setting.Name);
        dialog.componentInstance.Settings.get('AuthId').setValue(Setting.AuthId);
        dialog.componentInstance.Settings.get('AuthId').disable();
        dialog.componentInstance.Settings.get('Mps').setValue(Setting.Mps);
        dialog.componentInstance.Settings.get('Channel').setValue(Setting.Channel);
        dialog.componentInstance.Settings.get('OperType').setValue(Setting.OperType);
        dialog.componentInstance.Settings.get('Currency').setValue(Setting.Currency);
        dialog.componentInstance.Settings.get('Gate').setValue(Setting.Gate);
        dialog.componentInstance.Settings.get('TerminalAccessId').setValue(Setting.TerminalAccessId);
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const updateSetting = {
            SettingId: Setting.SettingId,
            Name: dialog.componentInstance.Settings.get('Name').value,
            AuthId: dialog.componentInstance.Settings.get('AuthId').value,
            Mps: dialog.componentInstance.Settings.get('Mps').value,
            Channel: dialog.componentInstance.Settings.get('Channel').value,
            OperType: dialog.componentInstance.Settings.get('OperType').value,
            Currency: dialog.componentInstance.Settings.get('Currency').value,
            Gate: dialog.componentInstance.Settings.get('Gate').value,
            TerminalAccessId: dialog.componentInstance.Settings.get('TerminalAccessId').value,
          };
          this.admin.updateSetting(updateSetting).then(resolve => {
            resolve.Created = new Date(resolve.Created).toLocaleString();
            resolve.Updated = new Date(resolve.Updated).toLocaleString();
            Object.assign(Setting, resolve);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          });
        }
      });
    });
  }

  updateRate(Rate: Rate) {
    const dialog = this.app.dialogue('Rate', 'add_eco',
      'Edit Rate', null, null, {
        edit: false,
        width: '40%',
        maxHeight: '600px',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Rate.get('FeeName').setValue(Rate.FeeName);
      dialog.componentInstance.Rate.get('FeeName').disabled();
      dialog.componentInstance.Rate.get('Rate').setValue(Rate.Context.Rate);
      dialog.componentInstance.Rate.get('FixRate').setValue(Rate.Context.FixRate);
      dialog.componentInstance.Rate.get('FixSum').setValue(Rate.Context.FixSum);
      dialog.componentInstance.Rate.get('MaxSum').setValue(Rate.Context.MaxSum);
      dialog.componentInstance.Rate.get('MinSum').setValue(Rate.Context.MinSum);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        // const NewRate = {
        //   SettingId: Rate.SettingId,
        //   DateBegin: new Date().toJSON(),
        //   Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
        //   FeeName: dialog.componentInstance.Rate.get('FeeName').value,
        //   Context: {
        //     Rate: Number(dialog.componentInstance.Rate.get('Rate').value),
        //     FixRate: Number(dialog.componentInstance.Rate.get('FixRate').value),
        //     FixSum: Number(dialog.componentInstance.Rate.get('FixSum').value),
        //     MaxSum: Number(dialog.componentInstance.Rate.get('MaxSum').value),
        //     MinSum: Number(dialog.componentInstance.Rate.get('MinSum').value)
        //   }
        // };
        // this.admin.createRate(NewRate).then(resolve => {
        //   resolve.DateBegin = new Date(resolve.DateBegin).toLocaleString();
        //   resolve.DateEnd = new Date(resolve.DateEnd).toLocaleString();
        //   resolve.Entity = 'Rate';
        //   node.Children.push(resolve);
        //   this.updateTree();
        // }).catch(reject => {
        //   this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        // });
      }
    });
  }

  updateOperator(Operator: Operator) {
    const dialog = this.app.dialogue('Operator', 'border_color',
      'Edit Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('Name').setValue(Operator.Name);
      dialog.componentInstance.Operator.get('Surname').setValue(Operator.Surname);
      dialog.componentInstance.Operator.get('Phone').setValue(Operator.Phone);
      dialog.componentInstance.Operator.get('Email').setValue(Operator.Email);
      dialog.componentInstance.Operator.get('Email').disable();
      dialog.componentInstance.Operator.get('AuthId').setValue(Operator.AuthId);
      dialog.componentInstance.Operator.get('AuthId').disable();
      dialog.componentInstance.Operator.get('MercId').setValue(Operator.MercId);
      dialog.componentInstance.Operator.get('MercId').disable();
      dialog.componentInstance.AdditionalData = JSON.stringify(Operator.AdditionalData, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateOperator = {
          AuthId: Operator.AuthId,
          Name: dialog.componentInstance.Operator.get('Name').value,
          Phone: dialog.componentInstance.Operator.get('Phone').value,
          Email: dialog.componentInstance.Operator.get('Email').value,
          Surname: dialog.componentInstance.Operator.get('Surname').value,
          MercId: dialog.componentInstance.Operator.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData),
        } as Operator;
        this.admin.updateOperator(updateOperator).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          // resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          Object.assign(Operator, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  merchantChangeActivity(Merchant: Merchant) {
    const enabled = Merchant.Enabled;
    this.admin.merchantChangeActivity(Merchant.MercId).then(resolve => {
      Merchant.Enabled = resolve.Enabled;
      Merchant['Children'][0].Children.forEach(item => {
        item.Enabled = false;
      });
      Merchant['Children'][1].Children.forEach(item => {
        item.Enabled = resolve.Enabled && item.AuthId === Merchant.AdminId;
      });
    }).catch(reject => {
      Merchant.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  authChangeActivity(Auth: Auth) {
    const enabled = Auth.Enabled;
    this.admin.authChangeActivity(Auth.AuthId).then(resolve => {
      Auth.Enabled = resolve.Enabled;
    }).catch(reject => {
      Auth.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  settingChangeActivity(Setting: AuthSetting) {
    const enabled = Setting.Enabled;
    this.admin.settingChangeActivity(Setting.SettingId).then(resolve => {
      Setting.Enabled = resolve.Enabled;
    }).catch(reject => {
      Setting.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  resetOperatorPassword(Auth: Auth) {
    const dialog = this.app.dialogue('SubmitWarn', 'password',
      'Reset password to Operator ' + Auth.AuthId + ' (' + Auth.Name + (Auth.Surname ? ' ' + Auth.Surname : '') + ') ?', null, null, {Submit: 'Reset password'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.resetOperatorPassword(Auth.AuthId).then(result => {
          this.app.say('accent', 'Password reset ' + result);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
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

  getMerchantDetail(Merchant: Merchant) {
    Merchant['Children'].forEach(i => {
      i['MercId'] = Merchant.MercId;
      i['Children'].forEach(j => {
        j['MercId'] = Merchant.MercId;
        if (j['Children']) {
          j['Children'].forEach(k => {
            k['MercId'] = Merchant.MercId;
          });
        }
      });
    });
  }

  deleteRate(Rate: Rate) {
    this.admin.deleteRate(Rate.RateId).then(() => {
      this.treeControl.dataNodes.forEach(merchant => {
        merchant.Children.forEach(folder => {
          folder.Children.forEach(item => {
            if (item.Children) {
              item.Children.forEach(child => {
                if (child.SettingId === Rate.UserSettingId) {
                  child.Children.forEach((rate, i) => {
                    if (rate.RateId === Rate.RateId) {
                      child.Children.splice(i, 1);
                      this.updateTree();
                    }
                  });
                }
              });
            }
          });
        });
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  updateTree() {
    const data = this.treeDataSource.data;
    this.treeDataSource.data = null;
    this.treeDataSource.data = data;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.treeDataSource.data = this.merchantTree;
    this.treeDataSource.data = this.treeDataSource.data.filter(merchant => merchant[this.FilterBy].toString().toLowerCase().includes(filterValue));
  }
}

//   updateSetting(Setting: UserSetting) {
//     const dialog = this.app.dialogue('Settings', 'border_color',
//       'Edit Settings', null, null, {
//         edit: false,
//         width: '40%',
//         Submit: 'Save'
//       });
//     dialog.afterOpened().subscribe(() => {
//       // dialog.componentInstance.Settings.get('SettingId').setValue(Setting.SettingId);
//       // dialog.componentInstance.Settings.get('SettingId').disable();
//       dialog.componentInstance.Settings.get('Name').setValue(Setting.Name);
//       dialog.componentInstance.Settings.get('AuthId').setValue(Setting.AuthId);
//       dialog.componentInstance.Settings.get('AuthId').disable();
//       dialog.componentInstance.Settings.get('TerminalId').setValue(Setting.TerminalId);
//       dialog.componentInstance.Settings.get('Mps').setValue(Setting.Mps);
//       dialog.componentInstance.Settings.get('Channel').setValue(Setting.Channel);
//       dialog.componentInstance.Settings.get('OperType').setValue(Setting.OperType);
//       dialog.componentInstance.Settings.get('Currency').setValue(Setting.Currency);
//       dialog.componentInstance.Settings.get('Account').setValue(Setting.Account);
//       dialog.componentInstance.Settings.get('OnlineEcomEnabled').setValue(Setting.OnlineEcomEnabled);
//       dialog.componentInstance.Settings.get('OnlineP2PEnabled').setValue(Setting.OnlineP2PEnabled);
//       dialog.componentInstance.Settings.get('OnlineDirectEnabled').setValue(Setting.OnlineDirectEnabled);
//       dialog.componentInstance.AdditionalData.codeMirror.setValue(Setting.AdditionalData.toString());
//     });
//     dialog.afterClosed().subscribe(() => {
//       if (dialog.componentInstance.Submit) {
//         const updateSetting = {
//           SettingId: Setting.SettingId,
//           AuthId: Setting.AuthId,
//           Name: dialog.componentInstance.Settings.get('Name').value,
//           TerminalId: dialog.componentInstance.Settings.get('TerminalId').value,
//           Mps: dialog.componentInstance.Settings.get('Mps').value,
//           Channel: dialog.componentInstance.Settings.get('Channel').value,
//           OperType: dialog.componentInstance.Settings.get('OperType').value,
//           Currency: dialog.componentInstance.Settings.get('Currency').value,
//           Account: dialog.componentInstance.Settings.get('Account').value,
//           OnlineEcomEnabled: dialog.componentInstance.Settings.get('OnlineEcomEnabled').value,
//           OnlineP2PEnabled: dialog.componentInstance.Settings.get('OnlineP2PEnabled').value,
//           OnlineDirectEnabled: dialog.componentInstance.Settings.get('OnlineDirectEnabled').value,
//           AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
//         } as UserSetting;
//         this.admin.updateSetting(updateSetting).then(resolve => {
//           resolve.Created = new Date(resolve.Created).toLocaleString();
//           resolve.Updated = new Date(resolve.Updated).toLocaleString();
//           resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
//           this.admin.UserSettings.forEach(item => {
//             if (resolve.SettingId === item.SettingId) {
//               Object.assign(item, resolve);
//             }
//           });
//         }).catch(reject => {
//           this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
//         });
//       }
//     });
//   }
//

