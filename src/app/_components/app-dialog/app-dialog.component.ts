import {AfterViewInit, Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Currency, Type} from '../../_services/references/references.service';
import {AuthAdapterService, Permission, Role} from '../../_services/auth-adapter/auth-adapter.service';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';
import {CdkDragDrop} from '@angular/cdk/drag-drop';
import {Account, AdminAreaService, Chargeback, Fraud, Merchant, Terminal} from '../../_services/admin-area/admin-area.service';
import {AppService} from '../../_services/app/app.service';
import {Section} from '../../_services/observer/observer.service';

@Component({
  selector: 'app-app-dialog',
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss']
})
export class AppDialogComponent implements OnInit, AfterViewInit {
  type: string;
  icon: string;
  title: string;
  subtitle?: any;
  message?: string;
  additional?: any;

  InputRequestForm: FormGroup;
  InputRequestTow: FormGroup;
  ExportProcesses: FormGroup;
  Permission: FormGroup;
  Merchant: FormGroup;
  Fraud: FormGroup;
  Terminal: FormGroup;
  Account: FormGroup;
  Settings: FormGroup;
  Rate: FormGroup;
  User: FormGroup;
  Operator: FormGroup;
  Balance: FormGroup;
  AdapterType: FormGroup;
  AdapterConfiguration: FormGroup;
  Section: FormGroup;
  GateTypes: Type[];
  Currencies: Currency[];
  InputRequest: string;
  CodeMirror: string;
  Submit: boolean;
  content = '';

  Merchants: Merchant[] = [];
  Roles: Role[] = [];
  Permissions: Permission[] = [];
  PermissionIds = [];
  permissionDataSource = new MatTableDataSource<Permission>(this.Permissions);
  selection = new SelectionModel<Permission>(true, []);
  displayedColumns: string[] = ['Select', 'PermissionId', 'Name'];

  ChannelTypes: string[] = [];
  PaymentsSystems: string[] = [];
  TransactionTypes: string[] = [];
  FeeTypes: string[] = [];
  Gate: string[];
  Currency: string[];

  AllRoles: Role[] = [];
  AvailableRoles: Role[] = [];
  ActiveRoles: Role[] = [];

  AllPermissions: Permission[] = [];
  AvailablePermissions: Permission[] = [];
  ActivePermissions: Permission[] = [];

  AccountsAccess: Account[] = [];

  AllTerminals: Terminal[] = [];
  AvailableTerminals: Terminal[] = [];
  TerminalsAccess: Terminal[] = [];
  Frauds: Fraud[] = [];

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: false
  };
  codeReader = '{}';
  codeEditor = '{}';
  Setting = '{}';
  AdditionalData = '{}';

  chargebackJson;
  chargebackFile;

  AdapterTypeCondition: boolean;
  baseSection: Section[];

  constructor(private formBuilder: FormBuilder, private dialog: MatDialog, private snackBar: MatSnackBar, private admin: AdminAreaService,
              private auth: AuthAdapterService, public app: AppService) {
  }

  ngOnInit(): void {
    switch (this.type) {
      case 'InputRequest': {
        this.InputRequestForm = this.formBuilder.group({
          InputRequest: ['', Validators.required],
        });
        break;
      }
      case 'InputRequestTow': {
        this.InputRequestTow = this.formBuilder.group({
          InputOne: ['', Validators.required],
          InputTow: [''],
        });
        break;
      }
      case 'ExportProcesses': {
        this.ExportProcesses = this.formBuilder.group({
          OnlyDefault: [true, Validators.required],
          LastModifyTimeStamp: [''],
        });
        break;
      }
      case 'Permission': {
        this.Permission = this.formBuilder.group({
          Name: ['', Validators.required],
          Description: [''],
          Type: ['Api'],
          ConfirmationRequired: [false],
        });
        break;
      }
      case 'Merchant': {
        this.Merchant = this.formBuilder.group({
          Name: ['', Validators.required],
          Company: [''],
          CompanyEng: [''],
          AgreementNumber: [''],
          AgreementDate: [new Date()],
          INN: [''],
          OKPP: [''],
          OGRN: [''],
          License: [''],
          DirectorName: [''],
          DirectorSurname: [''],
          Phone: ['', Validators.required],
          Email: ['', Validators.required],
        });
        break;
      }
      case 'Fraud': {
        this.Fraud = this.formBuilder.group({
          Name: ['', Validators.required],
          Description: [''],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'Account': {
        this.Account = this.formBuilder.group({
          Name: ['', Validators.required],
          AccountType: ['P', Validators.required],
          Currency: ['', Validators.required],
          MercId: ['', Validators.required],
          Gate: ['', Validators.required],
          RestAmount: [''],
          ExecutiveAmount: [''],
        });
        break;
      }
      case 'Terminal': {
        this.Terminal = this.formBuilder.group({
          Name: ['', Validators.required],
          Gate: ['', Validators.required],
          Currency: ['', Validators.required]
        });
        break;
      }
      case 'User': {
        this.User = this.formBuilder.group({
          Name: ['', Validators.required],
          FailedUrl: ['', Validators.required],
          SuccessUrl: ['', Validators.required],
          AuthId: [''],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'Operator': {
        this.Operator = this.formBuilder.group({
          Name: ['', Validators.required],
          Surname: ['', Validators.required],
          Phone: ['', Validators.required],
          Email: ['', Validators.required],
          AuthId: [''],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'Settings': {
        this.Settings = this.formBuilder.group({
          Name: ['', Validators.required],
          AuthId: ['', Validators.required],
          TerminalAccessId: ['', Validators.required],
          Mps: ['', Validators.required],
          Channel: ['', Validators.required],
          Gate: ['', Validators.required],
          OperType: ['', Validators.required],
          Currency: ['', Validators.required],
          FeeName: ['', this.additional.SettingRate ? Validators.required : ''],
          Rate: ['', this.additional.SettingRate ? Validators.required : ''],
          FixRate: [''],
          FixSum: [''],
          MaxSum: [''],
          MinSum: ['']
        });
        break;
      }
      case 'Rate': {
        this.Rate = this.formBuilder.group({
          FeeName: ['', Validators.required],
          Rate: ['', Validators.required],
          FixRate: [''],
          FixSum: [''],
          MaxSum: [''],
          MinSum: ['']
        });
        break;
      }
      case 'Balance': {
        this.Balance = this.formBuilder.group({
          Action: ['Change', Validators.required],
          Direction: ['D', Validators.required],
          Amount: ['', Validators.required]
        });
        break;
      }
      case 'AdapterType': {
        this.AdapterType = this.formBuilder.group({
          AdapterType: ['', Validators.required],
          MaxInstances: ['', Validators.required]
        });
        break;
      }
      case 'AdapterConfiguration': {
        this.AdapterConfiguration = this.formBuilder.group({
          Name: ['', Validators.required],
          Description: [''],
          Base: ['NO'],
          CloningConfigurationId: [''],
          Host: [''],
          IsContainerised: [false],
        });
        break;
      }
      case 'Section': {
        this.Section = this.formBuilder.group({
          Name: ['', Validators.required],
          Inherited: ['']
        });
        break;
      }
    }
  }

  ngAfterViewInit(): void {
    switch (this.type) {
      case 'CodeMirror': {
        // this.codeReader.codeMirror.setValue(this.additional['CodeMirror']);
        this.codeReader = this.additional['CodeMirror'];
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: true
        };
        break;
      }
      case 'EditCodeMirror': {
        // this.codeEditor.codeMirror.setValue(this.additional['CodeMirror']);
        this.codeEditor = this.additional['CodeMirror'];
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
        };
        break;
      }
      case 'Terminal': {
        // this.Setting.codeMirror.setValue('{}');
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
        };
        break;
      }
      case 'Fraud': {
        // this.Setting.codeMirror.setValue('{}');
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
        };
        break;
      }
      case 'User': {
        // this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
      case 'Operator': {
        // this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
      case 'Settings': {
        // this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
    }
  }

  validation() {
    // TODO: Create method for validators
  }

  addPermissionIds() {
    this.selection.selected.forEach(permission => {
      this.PermissionIds.push(permission.PermissionId);
    });
    // console.log(this.PermissionIds);
  }

  // Копирование в буфер
  copyStringToClipboard(copyData: string) {
    const el = document.createElement('textarea');
    el.value = copyData;
    el.setAttribute('readonly', '');
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      this.snackBar.open('Copied to clipboard', null, {
        panelClass: 'primary-snack-bar',
        duration: 5000,
        verticalPosition: 'top',
        horizontalPosition: 'center'
      });
    } catch (err) {
      // TODO Catch error
    }
    document.body.removeChild(el);
  }

  submit() {
    switch (this.type) {
      case 'InputRequest': {
        if (!this.InputRequestForm.invalid) {
          this.Submit = true;
          this.InputRequest = this.InputRequestForm.get('InputRequest').value;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'InputRequestTow': {
        if (!this.InputRequestTow.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'ExportProcesses': {
        if (!this.ExportProcesses.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Permission': {
        if (!this.Permission.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Merchant': {
        if (!this.Merchant.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Fraud': {
        if (!this.Fraud.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Account': {
        if (!this.Account.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Settings': {
        if (!this.Settings.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Rate': {
        if (!this.Rate.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Terminal': {
        if (!this.Terminal.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'User': {
        if (!this.User.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Operator': {
        if (!this.Operator.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Permissions': {
        this.addPermissionIds();
        this.Submit = true;
        this.dialog.getDialogById(this.type + '-dialog').close();
        break;
      }
      case 'Balance': {
        if (!this.Balance.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'AdapterType': {
        if (!this.AdapterType.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Section': {
        if (!this.Section.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'AdapterConfiguration': {
        if (!this.AdapterConfiguration.invalid) {
          if (this.AdapterTypeCondition && this.AdapterConfiguration.get('Host').value.length <= 0) {
            this.AdapterConfiguration.get('Host').setErrors({'invalid': 'Field is required'});
          } else if (this.AdapterConfiguration.get('Base').value === 'CLONE' && this.AdapterConfiguration.get('CloningConfigurationId').value.length <= 0) {
            this.AdapterConfiguration.get('CloningConfigurationId').setErrors({'invalid': 'Field is required'});
          } else {
            this.Submit = true;
            this.dialog.getDialogById(this.type + '-dialog').close();
          }
        }
        break;
      }
    }
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'permission': {
        this.permissionDataSource.filter = filterValue.trim().toLowerCase();
        if (this.permissionDataSource.paginator) {
          this.permissionDataSource.paginator.firstPage();
        }
        break;
      }
    }
  }

  isAllSelected(source: MatTableDataSource<Permission>) {
    const numSelected = this.selection.selected.length;
    const numRows = source.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle(source: MatTableDataSource<Permission>) {
    this.isAllSelected(source) ?
      this.selection.clear() :
      source.filteredData.forEach(row => this.selection.select(row));
  }

  checkboxLabel(source: MatTableDataSource<Permission>, row?: Permission): string {
    if (!row) {
      return `${this.isAllSelected(source) ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.PermissionId + 1}`;
  }

  removeRole(event: CdkDragDrop<Role[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id.slice(11));
      this.ActiveRoles.forEach((item, i) => {
        if (item.RoleId === id) {
          this.auth.removeRolesFromAuthId(this.additional['AuthId'], [id]).then(() => {
            this.ActiveRoles.splice(i, 1);
            this.AllRoles.forEach(role => {
              if (role.RoleId === item.RoleId) {
                this.AvailableRoles.push(role);
                this.AvailableRoles.sort((a, b) => {
                  if (a.RoleId > b.RoleId) {
                    return 1;
                  }
                  if (a.RoleId < b.RoleId) {
                    return -1;
                  }
                });
              }
            });
          });
        }
      });
    }
  }

  addRole(event: CdkDragDrop<Role[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id);
      this.AvailableRoles.forEach((item, i) => {
        if (item.RoleId === id) {
          // console.log(id);
          this.auth.addRolesToAuthId(this.additional['AuthId'], [id]).then(() => {
            this.ActiveRoles.push(item);
            this.ActiveRoles.sort((a, b) => {
              if (a.RoleId > b.RoleId) {
                return 1;
              }
              if (a.RoleId < b.RoleId) {
                return -1;
              }
            });
            this.AvailableRoles.splice(i, 1);
          });
        }
      });
    }
  }

  removePermission(event: CdkDragDrop<Permission[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id.slice(17));
      this.ActivePermissions.forEach((item, i) => {
        if (item.PermissionId === id) {
          this.auth.removePermissionsFromAuthId(this.additional['AuthId'], [id]).then(() => {
            this.ActivePermissions.splice(i, 1);
            this.AllPermissions.forEach(permission => {
              if (permission.PermissionId === item.PermissionId) {
                this.AvailablePermissions.push(permission);
                this.AvailablePermissions.sort((a, b) => {
                  if (a.PermissionId > b.PermissionId) {
                    return 1;
                  }
                  if (a.PermissionId < b.PermissionId) {
                    return -1;
                  }
                });
              }
            });
          });
        }
      });
    }
  }

  addPermission(event: CdkDragDrop<Permission[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id);
      this.AvailablePermissions.forEach((item, i) => {
        if (item.PermissionId === id) {
          // console.log(id);
          this.auth.assignPermissionsToAuthId(this.additional['AuthId'], [id]).then(() => {
            this.ActivePermissions.push(item);
            this.ActivePermissions.sort((a, b) => {
              if (a.PermissionId > b.PermissionId) {
                return 1;
              }
              if (a.PermissionId < b.PermissionId) {
                return -1;
              }
            });
            this.AvailablePermissions.splice(i, 1);
          });
        }
      });
    }
  }

  // removeAccount(event: CdkDragDrop<Account[]>) {
  //   if (event.previousContainer !== event.container) {
  //     const id = Number(event.item.element.nativeElement.id);
  //     this.AccountsAccess.forEach((item, i) => {
  //       if (item.AccountAccessId === id) {
  //         this.admin.deleteAccountAccesses(item.AccountAccessId).then(() => {
  //           this.AccountsAccess.splice(i, 1);
  //           this.AllAccounts.forEach(account => {
  //             if (account.Acc === item.Account) {
  //               this.AvailableAccounts.push(account);
  //               this.AvailableAccounts.sort((a, b) => {
  //                 if (a.AccountAccessId > b.AccountAccessId) {
  //                   return 1;
  //                 }
  //                 if (a.AccountAccessId < b.AccountAccessId) {
  //                   return -1;
  //                 }
  //               });
  //             }
  //           });
  //         });
  //       }
  //     });
  //   }
  // }
  //
  // addAccount(event: CdkDragDrop<Account[]>) {
  //   if (event.previousContainer !== event.container) {
  //     const id = Number(event.item.element.nativeElement.id);
  //     this.AvailableAccounts.forEach((item, i) => {
  //       if (item.AccountId === id) {
  //         const Name = item.AccountImg + `: ` + item.Acc + ' - ' + item.FundIso;
  //         this.admin.addAccountAccesses(this.additional['MerchantId'], item.Acc, Name).then(result => {
  //           this.AccountsAccess.push(result);
  //           this.AvailableAccounts.splice(i, 1);
  //         });
  //       }
  //     });
  //   }
  // }

  // accountAccessChangeActivity(Account: AccountOLD) {
  //   const enabled = Account.Enabled;
  //   this.admin.accountAccessChangeActivity(Account.AccountAccessId).then(resolve => {
  //     Account.Enabled = resolve.Enabled;
  //   }).catch(() => {
  //     Account.Enabled = enabled;
  //   });
  // }

  removeTerminal(event: CdkDragDrop<Terminal[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id);
      this.TerminalsAccess.forEach((item, i) => {
        if (item.TerminalAccessId === id) {
          this.admin.deleteTerminalAccesses(this.additional['MerchantId'], item.TerminalAccessId).then(() => {
            this.TerminalsAccess.splice(i, 1);
            this.AllTerminals.forEach(terminal => {
              if (terminal.TerminalId === item.TerminalId) {
                this.AvailableTerminals.push(terminal);
                this.AvailableTerminals.sort((a, b) => {
                  if (a.Gate > b.Gate) {
                    return 1;
                  }
                  if (a.Gate < b.Gate) {
                    return -1;
                  }
                });
              }
            });
          });
        }
      });
    }
  }

  addTerminal(event: CdkDragDrop<Terminal[]>) {
    if (event.previousContainer !== event.container) {
      const id = Number(event.item.element.nativeElement.id);
      this.AvailableTerminals.forEach((item, i) => {
        if (item.TerminalId === id) {
          const Name = item.Name + `: ` + item.Gate + ' - ' + item.Currency;
          this.admin.addTerminalAccesses(this.additional['MerchantId'], item.TerminalId, Name).then(result => {
            result['OriginalEnabled'] = item.Enabled;
            this.TerminalsAccess.push(result);
            this.AvailableTerminals.splice(i, 1);
          });
        }
      });
    }
  }

  terminalAccessChangeActivity(Terminal: Terminal) {
    const enabled = Terminal.Enabled;
    this.admin.terminalAccessChangeActivity(Terminal.TerminalAccessId).then(resolve => {
      Terminal.Enabled = resolve.Enabled;
    }).catch(() => {
      Terminal.Enabled = enabled;
    });
  }

  updateTerminal(Terminal: Terminal) {
    this.admin.updateTerminalAccess(Terminal).then(result => {
      Terminal = result;
    });
  }

  selectValue(Type, Event) {
    if (Type === 'Currency') {
      const TerminalAccessId = this.Settings.get('TerminalAccessId').value;
      const Gate = this.Settings.get('Gate').value;
      this.TerminalsAccess.forEach(terminal => {
        if (terminal.TerminalAccessId === TerminalAccessId) {
          if (terminal.Currency !== Event.value) {
            this.Settings.get('TerminalAccessId').setValue('');
          }
        }
      });
      this.TerminalsAccess = this.AvailableTerminals.filter(terminal => terminal['Currency'].toString().toLowerCase().includes(Event.value.toLowerCase()));
      this.TerminalsAccess = this.TerminalsAccess.filter(terminal => terminal['Gate'].toString().toLowerCase().includes(Gate.toLowerCase()));
    }
    if (Type === 'Gate') {
      const TerminalAccessId = this.Settings.get('TerminalAccessId').value;
      const Currency = this.Settings.get('Currency').value;
      this.TerminalsAccess.forEach(terminal => {
        if (terminal.TerminalAccessId === TerminalAccessId) {
          if (terminal.Gate !== Event.value) {
            this.Settings.get('TerminalAccessId').setValue('');
          }
        }
      });
      this.TerminalsAccess = this.AvailableTerminals.filter(terminal => terminal['Gate'].toString().toLowerCase().includes(Event.value.toLowerCase()));
      this.TerminalsAccess = this.TerminalsAccess.filter(terminal => terminal['Currency'].toString().toLowerCase().includes(Currency.toLowerCase()));
    }
    if (Type === 'Terminal') {
      const TerminalAccessId = this.Settings.get('TerminalAccessId').value;
      if (TerminalAccessId) {
        this.TerminalsAccess.forEach(terminal => {
          if (terminal.TerminalAccessId === TerminalAccessId) {
            this.Settings.get('Gate').setValue(terminal.Gate);
            this.Settings.get('Currency').setValue(terminal.Currency);
          }
        });
        this.TerminalsAccess = this.AvailableTerminals.filter(terminal => terminal['Gate'].toString().toLowerCase().includes(this.Settings.get('Gate').value.toLowerCase()));
        this.TerminalsAccess = this.TerminalsAccess.filter(terminal => terminal['Currency'].toString().toLowerCase().includes(this.Settings.get('Currency').value.toLowerCase()));
      } else {
        this.Settings.get('TerminalAccessId').setValue('');
        this.Settings.get('Gate').setValue('');
        this.Settings.get('Currency').setValue('');
        this.TerminalsAccess = this.AvailableTerminals;
      }
    }
    this.Gate = [];
    this.Currency = [];
    this.TerminalsAccess.forEach((terminal: Terminal) => {
      if (this.Gate.indexOf(terminal.Gate) === -1) {
        this.Gate.push(terminal.Gate);
      }
      if (this.Currency.indexOf(terminal.Currency) === -1) {
        this.Currency.push(terminal.Currency);
      }
    });
  }

  getChargebackFile(type, event) {
    console.log(event);
    this.app.importFromExcelFile(type, event).then(result => {
      result.jsonData.forEach((chargeback: Chargeback) => {
        this.admin.validateChargeback(chargeback).then(result => {
          chargeback.Errors = result;
          console.log(this.chargebackJson);
        }).catch(err => {
          this.app.say('warn', 'Validation error.');
          console.log(err);
        });
        this.chargebackJson = result.jsonData;
        this.chargebackFile = result.file.name;
      });
    }).catch(() => {
      this.app.say('warn', 'File error.');
      this.chargebackJson = null;
      this.chargebackFile = null;
    });
  }

}
