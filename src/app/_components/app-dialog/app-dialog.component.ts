import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Currency, GateType, ReferencesService, Type} from '../../_services/references/references.service';
import {AuthAdapterService, Permission, Role} from '../../_services/auth-adapter/auth-adapter.service';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';
import {CdkDragDrop} from '@angular/cdk/drag-drop';
import {
  Account,
  AdminAreaService,
  Auth,
  BinInfo,
  Chargeback,
  Fraud,
  Merchant,
  Provider,
  Terminal
} from '../../_services/admin-area/admin-area.service';
import {AppService} from '../../_services/app/app.service';
import {Section} from '../../_services/observer/observer.service';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';
import {ReferenceModel} from '../../_services/courses/courses.service';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {MatIconRegistry} from '@angular/material/icon';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {ReleaseInfo, WfmService} from '../../_services/wfm/wfm.service';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';
import {debounce, distinctUntilChanged, filter, switchMap, take, takeUntil} from 'rxjs/operators';
import {rules} from '../root/work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-rules';
import CustomLanguage from '../root/work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-lang';
import {Subject, timer} from "rxjs";
import {MatChipInputEvent} from "@angular/material/chips";
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";
import * as punycode from "punycode";

export interface ChargebackFields {
  CaseId: FormControl;
  Amount: FormControl;
  ClaimType: FormControl;
  Code: FormControl;
  CreationDate: FormControl;
  Currency: FormControl;
  Deadline: FormControl;
  TransactionDate: FormControl;
  TransactionId: FormControl;
  Index: number;
  Valid: boolean;
}

export interface Filed {
  type: string;
  label: string,
  placeholder: string,
  control: string,
  fullValue: boolean,
  prop: string,
  propName: string,
  withoutDash: boolean,
  searchable: boolean,
  manualInput: boolean,
  min: number,
  max: number,
  action: void,
  tooltip: string,
  options: any;
  pattern: string;
  patternMessage: string;
  accept: string;
  multiple: boolean;
  async: boolean;
  upperCase: boolean;
  separatorKeysCodes: number[];
  rows: number;
}

@Component({
  selector: 'app-app-dialog',
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss']
})
export class AppDialogComponent implements OnInit, AfterViewInit, OnDestroy {
  FormGroup: FormGroup;
  FormGroups: FormGroup[];
  FormFields: [Filed[]];

  type: string;
  icon: string;
  title: string;
  subtitle?: any;
  message?: string;
  additional?: any;

  TimeOut: number = 59;
  TimeOutInterval: any;

  FileName: string;
  file: SafeResourceUrl;
  files: any;
  tfa: boolean;

  DontAskAgain: boolean;

  InputRequestForm: FormGroup;
  InputRequestTow: FormGroup;
  ExportProcesses: FormGroup;
  WfmRelease: FormGroup;
  Permission: FormGroup;
  Merchant: FormGroup;
  Fraud: FormGroup;
  Terminal: FormGroup;
  Account: FormGroup;
  Settings: FormGroup;
  Rate: FormGroup;
  FeeRate: FormGroup;
  ProviderForm: FormGroup;
  User: FormGroup;
  Operator: FormGroup;
  SystemOperator: FormGroup;
  Balance: FormGroup;
  Course: FormGroup;
  CourseReference: FormGroup;
  AdapterType: FormGroup;
  AdapterConfiguration: FormGroup;
  Section: FormGroup;
  Ticket: FormGroup;
  Limit: FormGroup;
  Scheduler: FormGroup;

  selectedRelease: ReleaseInfo;
  NewRelease: ReleaseInfo;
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
  PaymentMethods: string[] = [];
  OperationTypes: string[] = [];
  Gate: string[];
  Currency: string[];
  DaysReserve: number[];
  GateTypes: GateType[] = [];
  Providers: Provider[] = [];
  Currencies: Currency[] = [];

  References: ReferenceModel[] = [];
  Releases: ReleaseInfo[] = [];

  TicketTypes: Type[];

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
  Websites: Auth[] = [];
  NewGateAccess: string;

  FilterGates: string;
  FilterGatesAccess: string;

  AllProviders: Provider[] = [];
  AvailableProviders: Provider[] = [];
  ProvidersAccess: Provider[] = [];

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: false
  } as any;
  codeReader = '{}';
  codeEditor = '{}';
  Setting = '{}';
  PublicSettings = '{}';
  AdditionalData = '{}';

  ChargebackFile;
  Chargebacks: ChargebackFields[] = [];
  ValidChargebacks: Chargeback[] = [];
  ChargebackSelectTab: string;

  ProviderPayouts: [{
    Id: number;
    PaymentSystem: string[];
    Currencies: string[];
    SuccessRatio: number;
    Fee: string;
  }?] = [];
  ProviderAcquiring: [{
    Id: number;
    PaymentSystem: string[];
    Currencies: string[];
    SuccessRatio: number;
    Fee: string;
  }?] = [];

  chargebackDisplayedColumns: string[] = ['CaseId', 'CreationDate', 'ClaimType', 'Code', 'Amount', 'Currency',
    'TransactionId', 'TransactionId', 'MercId', 'AuthId', 'Deadline'];
  chargebackDataSource = new MatTableDataSource<Chargeback>();
  @ViewChild('chargebackSort', {static: false}) chargebackSort: MatSort;
  @ViewChild('ChargebackTabs', {static: false}) ChargebackTabs: MatTabGroup;
  AdapterTypeCondition: boolean;
  baseSection: Section[] = [];

  SelectItems: any[];
  SelectedItem: any;

  CardCategories: { Name: string }[];
  CardBrands: { Name: string }[];
  CardCountries: { Alpha3: string; Name: string }[];
  CardTypes: { Name: string }[];
  BinsInfo: BinInfo[] = [];
  CardBanksInfo: { Name: string }[] = [];

  registerCompletionItemProvider;
  KeyWords: string[];
  binsSubject = new Subject<string>();
  banksSubject = new Subject<string>();
  unsubscribe = new Subject();

  constructor(private formBuilder: FormBuilder, private dialog: MatDialog, private snackBar: MatSnackBar, private admin: AdminAreaService, private references: ReferencesService,
              private auth: AuthAdapterService, public app: AppService, public wfm: WfmService, iconRegistry: MatIconRegistry, private sanitizer: DomSanitizer,
              private monacoLoaderService: MonacoEditorLoaderService) {
  }

  getTheme = () => this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark';

  ngOnInit(): void {
    switch (this.type) {
      case 'InputRequest': {
        this.InputRequestForm = this.formBuilder.group({
          InputRequest: ['', Validators.required]
        })
        break;
      }
      case 'InputRequestTow': {
        this.InputRequestTow = this.formBuilder.group({
          InputOne: ['', Validators.required],
          InputTow: [''],
        });
        break;
      }
      case 'TimeOut': {
        // this.TimeOut = 59;
        // this.TimeOutInterval = setInterval(() => {
        //   this.TimeOut -= 1;
        //   if (this.TimeOut <= 0) {
        //     clearInterval(this.TimeOutInterval);
        //     this.app.dialog.getDialogById('TimeOut-dialog').close();
        //   }
        // }, 1000);
        break;
      }
      case 'ExportProcesses': {
        this.ExportProcesses = this.formBuilder.group({
          OnlyDefault: [true, Validators.required],
          LastModifyTimeStamp: [''],
        });
        break;
      }
      case 'WfmRelease': {
        this.WfmRelease = this.formBuilder.group({
          IsPath: [false, Validators.required],
          ReleaseVersion: ['', Validators.required],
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
          Name: [null, Validators.required],
          Phone: [null, Validators.required],
          Email: [null, Validators.required],
          EmailForReporting: [null, Validators.required],
          Domain: [null, Validators.required],
          Company: [null],
          CompanyEng: [null],
          AgreementNumber: [null],
          AgreementDate: [new Date()],
          INN: [null],
          OKPP: [null],
          OGRN: [null],
          License: [null],
          DirectorName: [null, Validators.required],
          DirectorSurname: [null, Validators.required],
          IgnoreBalancesControl: [true, Validators.required],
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
          Acquiring: [false],
          Payouts: [false],
          WireTransfers: [false],
        });
        break;
      }
      case 'Terminal': {
        this.Terminal = this.formBuilder.group({
          Name: ['', Validators.required],
          Gate: ['', Validators.required],
          MercId: [''],
          Currency: ['', Validators.required]
        });
        break;
      }
      case 'User': {
        this.User = this.formBuilder.group({
          Name: ['', Validators.required],
          PublicKey: this.additional['edit'] ? [''] : ['', Validators.required],
          FailedUrl: [''],
          SuccessUrl: [''],
          AuthId: [''],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'Operator': {
        this.Operator = this.formBuilder.group({
          Name: ['', Validators.required],
          Surname: [''],
          Phone: ['', Validators.required],
          Email: ['', Validators.required],
          AuthId: [''],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'SystemOperator': {
        this.SystemOperator = this.formBuilder.group({
          Name: ['', Validators.required],
          Phone: [''],
          Email: ['', Validators.required],
          IgnoreGrantOptions: [false],
          IgnoreOwner: [false],
          RoleId: [458]
        });
        break;
      }
      case 'Gate': {
        this.ProviderForm = this.formBuilder.group({
          Name: [null, Validators.required],
          Gate: [null, Validators.required],
          Description: [null, Validators.required],
          Settlements: [null],
          Documentation: [null],
          AcquiringSystems: [null],
          PayoutSystems: [null],
          TargetJurisdictions: [null],
          TargetIndustries: [null],
          ProhibitedJurisdictions: [null],
          ProhibitedIndustries: [null],
          AcquiringRatio: [null],
          PayoutRatio: [null],
          File: [null],
          Coverage: [null, Validators.required],
          PaymentMethods: [null, Validators.required],
          ProcessingCurrency: [null, Validators.required],
          Settlement: [null, Validators.required],
          AdditionalFeatures: [null, Validators.required],
        });
        break;
      }
      case 'Balance': {
        this.Balance = this.formBuilder.group({
          Action: ['Change', Validators.required],
          Direction: ['D', Validators.required],
          Amount: ['', Validators.required],
          Description: ['']
        });
        break;
      }
      case 'CourseReference': {
        this.CourseReference = this.formBuilder.group({
          // Name: ['', Validators.required],
          CourseType: ['', Validators.required],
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
          DisplayName: [''],
          Inherited: ['']
        });
        break;
      }
      case 'Ticket': {
        this.Ticket = this.formBuilder.group({
          MercId: ['', Validators.required],
          Website: ['', Validators.required],
          Reason: ['', Validators.required],
          Type: [null],
        });
        break;
      }
      case 'Limit': {
        this.Limit = this.formBuilder.group({
          MercId: [null, Validators.required],
          InitDate: [new Date(), Validators.required],
          Type: ['DayCount', Validators.required],
          Days: [null, Validators.required],
          MaxAmount: [null],
          MinAmount: [null],
          LimitAmount: [null, Validators.required],
          Terminal: [null, Validators.required],
          OperType: [null],
          Gate: [null],
          PaymentSystem: [null],
          Currency: [null],
          CardNumber: [null],

        });
        break;
      }
      case 'Scheduler': {
        this.Scheduler = this.formBuilder.group({
          JobName: [null, Validators.required],
          ProcessName: [null, Validators.required],
          CommandName: [null, Validators.required],
          CronTrigger: [null, Validators.required],
          StartDate: [new Date(), Validators.required],
          EndDate: [new Date(), Validators.required],
        });
        break;
      }
      case 'Rules': {
        this.binsSubject.pipe(
          debounce(() => timer(400)),
          distinctUntilChanged(),
          switchMap(bin => this.admin.getBinInfo(bin)),
          takeUntil(this.unsubscribe),
        ).subscribe((bins: BinInfo[]) => {
          const currentBins = [];
          if (this.FormGroup.get('BinList').value) {
            this.FormGroup.get('BinList').value.forEach(value => {
              this.BinsInfo.forEach(bin => {
                if (bin.Bin === value) {
                  currentBins.push(bin);
                }
              })
            });
          }
          currentBins.forEach(value => {
            bins.forEach((bin, index) => {
              if (bin.Bin === value.Bin) {
                bins.splice(index, 1);
              }
            })
          })
          this.BinsInfo = [...currentBins, ...bins];
        });
        this.banksSubject.pipe(
          debounce(() => timer(400)),
          distinctUntilChanged(),
          switchMap(bank => this.admin.getBankInfo(bank)),
          takeUntil(this.unsubscribe),
        ).subscribe((banks: { Name: string }[]) => {
          const currentBanks = [];
          if (this.FormGroup.get('CardBanks').value) {
            this.FormGroup.get('CardBanks').value.forEach(value => {
              this.CardBanksInfo.forEach(bank => {
                if (bank.Name === value) {
                  currentBanks.push(bank);
                }
              })
            });
          }
          currentBanks.forEach(value => {
            banks.forEach((bank, index) => {
              if (bank.Name === value.Name) {
                banks.splice(index, 1);
              }
            })
          })
          this.CardBanksInfo = [...currentBanks, ...banks];
        });
        break;
      }
    }
    if (!this.FormGroup) {
      this.FormGroup = this.formBuilder.group({});
    }
  }

  ngAfterViewInit(): void {
    switch (this.type) {
      case 'CodeMirror': {
        // this.codeReader.codeMirror.setValue(this.additional['CodeMirror']);
        this.codeReader = this.additional['CodeMirror'];
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: this.additional['Language'] ?? 'json',
          readOnly: true,
          wordWrap: 'on'
        };
        break;
      }
      case 'EditCodeMirror': {
        // this.codeEditor.codeMirror.setValue(this.additional['CodeMirror']);
        this.codeEditor = this.additional['CodeMirror'];
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: this.additional['Language'] ?? 'json',
          readOnly: false,
          wordWrap: 'on'
        };
        if (this.additional['KeyWords']) {
          this.KeyWords = this.additional['KeyWords'];
          this.monacoLoaderService.isMonacoLoaded$.pipe(filter((isLoaded: boolean) => isLoaded), take(1)).subscribe(() => {
            monaco.editor.defineTheme(this.getTheme(),
              {
                base: this.getTheme(),
                inherit: true,
                rules,
                colors: {}
              });
            setTimeout(() => {
              this.updateMonaco(this.additional['Language'] ?? 'json');
            }, 500);
          });
        }
        break;
      }
      case 'Terminal': {
        // this.Setting.codeMirror.setValue('{}');
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
          wordWrap: 'on'
        };
        break;
      }
      case 'CourseReference': {
        // this.Setting.codeMirror.setValue('{}');
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
          wordWrap: 'on'
        };
        break;
      }
      case 'Fraud': {
        // this.Setting.codeMirror.setValue('{}');
        this.monacoOption = {
          theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          language: 'json',
          readOnly: false,
          wordWrap: 'on'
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

  validation(type?: string) {
    switch (type) {
      case 'PublicKey' : {
        this.app.importRsaKey(this.User.get('PublicKey').value).then(() => {
          this.User.get('PublicKey').setErrors(null);
        }).catch(error => {
          this.User.get('PublicKey').setErrors({'invalid': error});
        });
        break;
      }
      default: {
        break;
      }
    }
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

  addFile(event, control?: string, formGroup?: FormGroup) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.admin.registerUploadFile(event.target.files[0].name).then(fileId => {
          this.admin.sendFile(fileId, event.target.files)
            .then(() => {
              this.file = this.sanitizer.bypassSecurityTrustUrl(reader.result.toString());
              this.files = event.target.files;
              if (control) {
                formGroup ? formGroup.get(control).setValue('/files/' + fileId) : this.FormGroup.get(control).setValue('/files/' + fileId);
              }
            });
        });
      };
    }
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
      case 'WfmRelease': {
        if (!this.WfmRelease.invalid) {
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
      case 'FeeRate': {
        if (!this.FeeRate.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Gate': {
        if (!this.ProviderForm.invalid) {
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
          if (!this.additional['edit']) {
            this.app.importRsaKey(this.User.get('PublicKey').value).then(() => {
              this.User.get('PublicKey').setErrors(null);
              this.Submit = true;
              this.dialog.getDialogById(this.type + '-dialog').close();
            }).catch(error => {
              this.User.get('PublicKey').setErrors({'invalid': error});
            });
          } else {
            this.Submit = true;
            this.dialog.getDialogById(this.type + '-dialog').close();
          }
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
      case 'SystemOperator': {
        if (!this.SystemOperator.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Chargebacks': {
        if (this.ValidChargebacks.length > 0) {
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
      case 'CourseReference': {
        if (!this.CourseReference.invalid) {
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
      case 'Ticket': {
        if (!this.Ticket.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Limit': {
        if (!this.Limit.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Select': {
        if (this.SelectedItem) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'AdapterConfiguration': {
        if (!this.AdapterConfiguration.invalid) {
          // if (this.AdapterTypeCondition && this.AdapterConfiguration.get('Host').value.length <= 0) {
          //   this.AdapterConfiguration.get('Host').setErrors({'invalid': 'Field is required'});
          // } else
          if (this.AdapterConfiguration.get('Base').value === 'CLONE' && this.AdapterConfiguration.get('CloningConfigurationId').value.length <= 0) {
            this.AdapterConfiguration.get('CloningConfigurationId').setErrors({'invalid': 'Field is required'});
          } else {
            this.Submit = true;
            this.dialog.getDialogById(this.type + '-dialog').close();
          }
        }
        break;
      }
      case 'Rules': {
        if (!this.FormGroup.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'FileBindings': {
        if (this.files) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close(this.files);
        }
        break;
      }
      case 'GroupTemplates': {
        console.log(this.FormGroups.map(value => value.invalid).includes(true));
        if (!this.FormGroups.map(value => value.invalid).includes(true)) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Templates': {
        if (!this.FormGroup.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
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

  removeRole(event?: CdkDragDrop<Role[]>, role?: Role) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(11));
      }
    } else if (role) {
      id = role.RoleId;
    }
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

  addRole(event?: CdkDragDrop<Role[]>, role?: Role) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(11));
      }
    } else if (role) {
      id = role.RoleId;
    }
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

  display(value: any, names: string[]) {
    return value;
  }

  removePermission(event?: CdkDragDrop<Permission[]>, permission?: Permission) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(17));
      }
    } else if (permission) {
      id = permission.PermissionId;
    }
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

  addPermission(event?: CdkDragDrop<Permission[]>, permission?: Permission) {
    let id;
    console.log(permission);
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id);
      }
    } else if (permission) {
      id = permission.PermissionId;
    }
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

  removeTerminal(event?: CdkDragDrop<Terminal[]>, terminal?: Terminal) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(7));
        terminal = this.TerminalsAccess.find(value => value.Id === id);
      }
    } else if (terminal) {
      id = terminal.Id;
    }
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Terminal "${terminal.Id} - ${terminal.Name}" from Merchant ${terminal.MercId} ?`,
      '* after that, all merchant settings for the selected terminal will become incorrect!',
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.TerminalsAccess.forEach((item, i) => {
          if (item.Id === id) {
            this.admin.deleteTerminalAccesses(this.additional['MerchantId'], item.Id).then(() => {
              this.TerminalsAccess.splice(i, 1);
              this.AllTerminals.forEach(terminal => {
                if (terminal.Id === item.TerminalId) {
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
    });
  }

  addTerminal(event?: CdkDragDrop<Terminal[]>, terminal?: Terminal) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(9));
      }
    } else if (terminal) {
      id = terminal.Id;
    }
    this.AvailableTerminals.forEach((item, i) => {
      if (item.Id === id) {
        const Name = item.Name;
        this.admin.addTerminalAccesses(this.additional['MerchantId'], item.Id, Name).then(result => {
          result['OriginalEnabled'] = item.Enabled;
          this.AccountsAccess.forEach(account => {
            if (account.MercId === result.MercId &&
              account.Gate === result.Gate &&
              account.Currency === result.Currency && account.AccountingType === 'processing') {
              result.AccountId = account.AccountId;
            }
            if (account.MercId === result.MercId &&
              account.Gate === result.Gate &&
              account.Currency === result.Currency && account.AccountingType === 'rr') {
              result.RollingReserveAccountId = account.AccountId;
            }
            if (account.MercId === result.MercId &&
              account.Gate === result.Gate &&
              account.Currency === result.Currency && account.AccountingType === 'chb') {
              result.ChargebackAccountId = account.AccountId;
            }
          });
          this.Frauds.forEach(fraud => {
            if (fraud.Name === result.MercId + '_default') {
              result.FraudSettingId = fraud.Id;
            }
          });
          if (result.AccountId && result.FraudSettingId) {
            this.terminalAccessChangeActivity(result);
          }
          this.updateTerminal(result);
          this.TerminalsAccess.push(result);
          this.AvailableTerminals.splice(i, 1);
        });
      }
    });
  }

  addGateAccess() {
    this.admin.addGateAccess(this.additional['MerchantId'], this.NewGateAccess)
      .then(() => {
        this.admin.getMerchantTerminals(this.additional['MerchantId'])
          .then(allTerminals => {
            console.log(allTerminals);
            allTerminals.sort((a, b) => {
              if (a.Gate > b.Gate) {
                return 1;
              }
              if (a.Gate < b.Gate) {
                return -1;
              }
            });
            let availableTerminals: Terminal[] = [];
            Object.assign(availableTerminals, allTerminals);
            availableTerminals.forEach(terminal => {
              this.GateTypes.forEach((gate, i) => {
                if (gate.Name === terminal.Gate) {
                  this.GateTypes.splice(i, 1);
                }
              });
            });
            this.TerminalsAccess.forEach(access => {
              availableTerminals.forEach((terminal, i) => {
                if (terminal.Id === access.TerminalId) {
                  access['OriginalEnabled'] = terminal.Enabled;
                  availableTerminals.splice(i, 1);
                }
              });
            });
            this.AllTerminals = allTerminals;
            this.AvailableTerminals = availableTerminals;
          })
          .catch();
      })
      .catch();
  }

  addAccount(terminal: Terminal, AccountingType: string) {
    const Account = {
      AccountingType,
      Name: `${this.additional.MerchantId}_${terminal.Gate}_${terminal.Currency}`,
      MercId: this.additional.MerchantId,
      Gate: terminal.Gate,
      AccountType: 'P',
      Currency: terminal.Currency,
      RestAmount: 0,
      ExecutiveAmount: 0,
      Acquiring: true,
      Payouts: true,
      WireTransfers: true,
      Enabled: true,
    } as Account;
    this.Currencies.forEach(item => {
      if (Account.Currency === item.Code) {
        Account.MinorUnits = item.MinorUnits;
      }
    });
    this.admin.addAccount(Account).then(result => {
      this.AccountsAccess.push(result);
      switch (AccountingType) {
        case 'processing': {
          terminal.AccountId = result.AccountId;
          break;
        }
        case 'rr': {
          terminal.RollingReserveAccountId = result.AccountId;
          break;
        }
        case 'chb': {
          terminal.ChargebackAccountId = result.AccountId;
          break;
        }
      }
      this.updateTerminal(terminal);
    });
  }

  getAccount(terminal: Terminal, AccountingType: string): boolean {
    const account = this.AccountsAccess.find(element =>
      element.Gate === terminal.Gate && element.Currency === terminal.Currency && element.AccountingType === AccountingType);
    return !account;
  }

  terminalAccessChangeActivity(Terminal: Terminal) {
    const enabled = Terminal.Enabled;
    this.admin.terminalAccessChangeActivity(Terminal.Id).then(resolve => {
      Terminal.Enabled = resolve.Enabled;
    }).catch(() => {
      Terminal.Enabled = enabled;
    });
  }

  terminalAccessGetRelatedData(Terminal: Terminal) {
    this.admin.terminalAccessGetRelatedData(Terminal.Id)
      .then(result => {
        const dialog = this.app.dialogue('Templates', 'add_circle',
          `Add Terminal Access Attributes`, `${Terminal.Id} - ${Terminal.Name}`, null, {
            width: '40%',
            Theme: 'accent',
            Submit: 'Submit'
          });
        const Fields = [];
        const Form = this.formBuilder.group({});
        Form.registerControl('Websites', new FormControl(null, Validators.required));
        Fields.push([{
          type: 'select',
          label: 'Websites',
          control: 'Websites',
          options: result.Auths,
          multiple: true,
          fullValue: true,
          prop: 'AuthId',
          propName: 'Name'
        }]);
        if (result.PayingPaymentMethods.length > 0) {
          Form.registerControl('PayinPaymentMethods', new FormControl(null));
          Fields.push([{
            type: 'select',
            label: 'Payment methods for Payins',
            control: 'PayinPaymentMethods',
            options: result.PayingPaymentMethods,
            multiple: true,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          }]);
        }
        if (result.PayoutPaymentMethods.length > 0) {
          Form.registerControl('PayoutPaymentMethods', new FormControl(null));
          Fields.push([{
            type: 'select',
            label: 'Payment methods for Payout',
            control: 'PayoutPaymentMethods',
            options: result.PayoutPaymentMethods,
            multiple: true,
            fullValue: true,
            prop: 'Id',
            propName: 'Name'
          }]);
        }
        dialog.componentInstance.FormGroup = Form;
        dialog.componentInstance.FormFields = Fields;
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const terminalAttributes = {
              TerminalAccessId: Terminal.Id,
              ...dialog.componentInstance.FormGroup.value
            };
            this.admin.terminalAccessChangeAttributes(terminalAttributes)
              .then(result => {
                Terminal.Attributes = JSON.stringify(result.Attributes, null, 2);
              });
          }
        });
      });
  }

  updateTerminal(terminal: Terminal) {
    if (!terminal.DaysReserve) {
      terminal.DaysReserve = 180;
    }
    this.admin.updateTerminalAccess(terminal).then(result => {
      Object.assign(terminal, result);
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
    this.app.importFromExcelFile(type, event).then(importFile => {
      importFile.jsonData.forEach((item: Chargeback, index) => {
        const Chargeback = {
          CreationDate: new FormControl(new Date(item.CreationDate).toJSON(), [Validators.required]),
          Deadline: new FormControl(new Date(item.Deadline).toJSON(), [Validators.required]),
          TransactionDate: new FormControl(new Date(item.TransactionDate).toJSON(), [Validators.required]),
          CaseId: new FormControl(item.CaseId, [Validators.required]),
          Amount: new FormControl(item.Amount, [Validators.required]),
          ClaimType: new FormControl(item.ClaimType, [Validators.required]),
          Code: new FormControl(item.Code),
          Currency: new FormControl(item.Currency, [Validators.required]),
          TransactionId: new FormControl(item.TransactionId, [Validators.required]),
          Index: index,
          Valid: null
        };
        this.Chargebacks.push(Chargeback);
      });
      setTimeout(() => {
        this.Chargebacks.forEach((Chargeback) => {
          this.validateChargeback(Chargeback);
        });
      }, 100);

      this.ChargebackFile = importFile.file.name;
    }).catch(() => {
      this.app.say('warn', 'File error.');
      this.ValidChargebacks = [];
      this.ChargebackFile = null;
    });
  }

  validateChargeback(Chargeback: ChargebackFields) {
    let item = {
      CreationDate: new Date(Chargeback.CreationDate.value).toJSON(),
      Deadline: new Date(Chargeback.Deadline.value).toJSON(),
      TransactionDate: new Date(Chargeback.TransactionDate.value).toJSON(),
      CaseId: Chargeback.CaseId.value,
      Amount: Chargeback.Amount.value * 100,
      ClaimType: Chargeback.ClaimType.value,
      Code: Chargeback.Code.value,
      Currency: Chargeback.Currency.value,
      TransactionId: Chargeback.TransactionId.value
    } as Chargeback;
    this.admin.validateChargeback(item).then(result => {
      if (result.Validations && result.Validations.length > 0) {
        result.Validations.forEach(error => {
          if (error.Field === 'ChargeBack') {
            Chargeback.Valid = false;
            this.app.say('warn', error.Text);
          } else {
            Chargeback[error.Field].setErrors({'invalid': error.Text});
            Chargeback.Valid = false;
            document.getElementById(error.Field + Chargeback.Index).focus();
            document.getElementById('ConfirmBTN').focus();
          }
        });
      } else {
        Chargeback.Valid = true;
        item = result.Chargeback;
        this.Chargebacks.forEach((ChargebackField, i) => {
          if (ChargebackField.Index === Chargeback.Index) {
            this.Chargebacks.splice(i, 1);
          }
        });
        if (this.Chargebacks.length <= 0) {
          this.ChargebackTabs.selectedIndex = 1;
        }
        this.ValidChargebacks.push(item);
        const ViewItem = Object.assign({}, item);
        // console.log(item);
        // console.log(ViewItem);
        ViewItem['Index'] = Chargeback.Index;
        ViewItem.Amount = ViewItem.Amount / 100;
        ViewItem.CreationDate = new Date(ViewItem.CreationDate).toLocaleString('RU');
        ViewItem.TransactionDate = new Date(ViewItem.TransactionDate).toLocaleString('RU');
        ViewItem.Deadline = new Date(ViewItem.Deadline).toLocaleString('RU');
        this.chargebackDataSource.data.push(ViewItem); // = new MatTableDataSource<Chargeback>();
        this.chargebackDataSource.sort = this.chargebackSort;
        // console.log(this.ValidChargebacks);
      }
    }).catch(() => {
      this.app.say('warn', 'Validation error.');
      // console.log(err);
    });
  }

  exportInvalidChargebacks() {
    const Invalids = [];
    this.Chargebacks.forEach(item => {
      let Invalid = {
        CreationDate: item.CreationDate.value,
        Deadline: item.Deadline.value,
        TransactionDate: item.TransactionDate.value,
        CaseId: item.CaseId.value,
        Amount: item.Amount.value,
        ClaimType: item.ClaimType.value,
        Code: item.Code.value,
        Currency: item.Currency.value,
        TransactionId: item.TransactionId.value
      } as Chargeback;
      Invalids.push(Invalid);
    });
    this.app.exportAsExcelFile(Invalids, 'InvalidChargebacks');
  }

  getFieldErrorMessage(Filed) {
    if (Filed.hasError('required')) {
      return 'You must enter a value';
    }
    return Filed.hasError('invalid') ? Filed.errors['invalid'] : '';
  }

  downloadChargebackExample() {
    const chargebacks = [];
    const ClaimType = ['Retrieval request', 'Chargeback', 'Pre-arbitration', 'Arbitration', 'Pre-compliance', 'Compliance'];
    const Code = ['28', '30', '33', '34', '05', '21', 'Нарушение технологии совершения операции', 'Товар не получен', 'Фрод', '4853', '13.8'];
    const Currency = ['RUB', 'USD', 'EUR'];
    for (let i = 0; i < 15; i++) {
      const chargeback = {
        CaseId: (Math.floor(Math.random() * 10000)).toString(),
        Amount: Number((Math.random() * (1000))),
        ClaimType: ClaimType[Math.floor(Math.random() * ClaimType.length)],
        Code: Code[Math.floor(Math.random() * Code.length)],
        CreationDate: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).toLocaleString('RU'),
        Currency: Currency[Math.floor(Math.random() * Currency.length)],
        Deadline: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).toLocaleString('RU'),
        TransactionDate: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 5).toLocaleString('RU'),
        TransactionId: 'String'
      } as Chargeback;
      chargebacks.push(chargeback);
    }
    this.app.exportAsCsvFile(chargebacks, 'ChargebacksExample');
  }

  addNewRelease() {
    this.WfmRelease.get('ReleaseVersion').setValue('');
    let increment;
    if (this.Releases.length > 0) {
      const LustRelease = this.Releases[0];
      increment = Number(LustRelease.ReleaseName.slice(2));
      increment += 1;
    } else {
      increment = 1;
    }
    this.NewRelease = {
      ReleaseName: 'v.' + increment.toFixed(0),
      ProcessNames: this.additional['Names']
    } as ReleaseInfo;
    this.selectedRelease = null;
    setTimeout(() => {
      this.WfmRelease.get('ReleaseVersion').setValue(this.NewRelease.ReleaseName.slice(2));
      this.WfmRelease.get('IsPath').setValue(false);
    }, 100);
  }

  setRelease(Release: ReleaseInfo) {
    this.WfmRelease.get('IsPath').setValue(true);
    this.selectedRelease = Release;
  }

  setIndicator(terminal?: Terminal) {
    if (terminal) {
      this.Limit.get('Currency').setValue(terminal.Currency);
      this.Limit.get('Currency').disable();
      this.Limit.get('Gate').setValue(terminal.Gate);
      this.Limit.get('Gate').disable();
    } else {
      this.Limit.get('Currency').enable();
      this.Limit.get('Gate').enable();
    }

  }

  Validator(FormGroup: FormGroup, Field: string, Checked: boolean, Value: string) {
    FormGroup.removeControl(Field);
    if (Checked) {
      FormGroup.registerControl(Field, new FormControl(Value, Validators.required));
    }
  }

  removeTableItem(data: Array<any>, tableItem) {
    data.forEach((item, i) => {
      if (item.Id === tableItem.Id) {
        data.splice(i, 1);
      }
    });
  }

  filterProcessingAccount(account: Account) {
    return account.AccountingType === 'processing';
  }

  filterRollingAccount(account: Account) {
    return account.AccountingType === 'rr';
  }

  filterChargeAccount(account: Account) {
    return account.AccountingType === 'chb';
  }

  filterGateTerminals() {
    if (this.FilterGates) {
      let result: Terminal[] = [];
      this.AvailableTerminals.forEach(TerminalsAccess => {
        if (this.FilterGates === TerminalsAccess.Gate) {
          result = result.concat(this.AvailableTerminals.filter(terminal => terminal.Id === TerminalsAccess.Id));
        }
      });
      return result;
    } else {
      return this.AvailableTerminals;
    }
  }

  filterGateTerminalsAccess() {
    if (this.FilterGatesAccess) {
      let result: Terminal[] = [];
      this.TerminalsAccess.forEach(TerminalsAccess => {
        if (this.FilterGatesAccess === TerminalsAccess.Gate) {
          result = result.concat(this.TerminalsAccess.filter(terminal => terminal.Id === TerminalsAccess.Id));
        }
      });
      return result;
    } else {
      return this.TerminalsAccess;
    }
  }

  addProvider(event?: CdkDragDrop<Provider[]>, Provider?: Provider) {
    let id;
    if (event) {
      if (event.previousContainer !== event.container) {
        id = Number(event.item.element.nativeElement.id.slice(9));
      }
    } else if (Provider) {
      id = Provider.Id;
    }
    this.AvailableProviders.forEach((item, i) => {
      if (item.Id === id) {
        this.references.addProviderAccess(this.additional['MerchantId'], item.Id).then(result => {
          this.ProvidersAccess.push(result);
          this.AvailableProviders.splice(i, 1);
          this.AvailableProviders.forEach(item => {
            if (result.Gate === item.Gate) {
              item.Disabled = true;
            }
          });
        });
      }
    });
  }

  removeProvider() {

  }

  providerAccessChangeName(Provider: Provider) {
    if (Provider.Name.match(RegExp(/^.{3,}$/))) {
      Provider['inlineChange'] = false;
      this.admin.providerAccessChangeName(Provider.Name, Provider.Id).then(() => {
      });
    } else {
      this.app.say('primary', 'Minimum three symbols');
    }
  }

  changeStatusProvider(Provider: Provider) {
    const status = Provider.Status;
    this.references.changeStatusProvider(this.additional['MerchantId'], Provider.Id)
      .then(result => {
        Provider.Status = result.Status;
      })
      .catch(() => {
        Provider.Status = status;
      });
  }

  filterGateProviders() {
    if (this.FilterGates) {
      let result: Provider[] = [];
      this.AvailableProviders.forEach(ProviderAccess => {
        if (this.FilterGates === ProviderAccess.Gate) {
          result = result.concat(this.AvailableProviders.filter(Provider => Provider.Id === ProviderAccess.Id));
        }
      });
      return result;
    } else {
      return this.AvailableProviders;
    }
  }

  filterGateProvidersAccess() {
    if (this.FilterGatesAccess) {
      let result: Provider[] = [];
      this.ProvidersAccess.forEach(ProviderAccess => {
        if (this.FilterGatesAccess === ProviderAccess.Gate) {
          result = result.concat(this.ProvidersAccess.filter(Provider => Provider.Id === ProviderAccess.Id));
        }
      });
      return result;
    } else {
      return this.ProvidersAccess;
    }
  }

  getOriginalProvider(ProviderId: number): Provider {
    return this.AllProviders.find(item => item.Id === ProviderId);
  }

  loadFile(handlerType: string, event) {
    let files;
    if (handlerType === 'drop') {
      files = event;
    } else {
      files = event.target.files;
    }
    const file = files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.FileName = file.name;
      this.files = files;
    };
  }

  updateMonaco(language) {
    monaco.languages.setMonarchTokensProvider(language, CustomLanguage);
    const getKeyWords = (range) => this.KeyWords.map(x => getKeyword(x, range));
    const getKeyword = (name, range) => ({
      label: name,
      kind: monaco.languages.CompletionItemKind.Keyword,
      insertText: name,
      range: range
    });
    this.registerCompletionItemProvider = monaco.languages.registerCompletionItemProvider(language, {
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };
        return {
          suggestions: getKeyWords(range)
        };
      }
    });
  }

  // region Templates

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string) {
    const list = [...this.FormGroup.get(control).value];
    this.removeFirst(list, value);
    this.FormGroup.controls[control].setValue(list);
  }

  setAmountRules(Form) {
    // if (Number(Form.get('MinAmount').value) > Number(Form.get('MaxAmount').value)) {
    //   Form.get('MinAmount').setValue(Number(Form.get('MaxAmount').value) - 0.01);
    // } else
    if (Form.get('FixAmount').value) {
      Form.get('MinAmount').setValue(null);
      Form.get('MinAmount').disable();
      Form.get('MaxAmount').setValue(null);
      Form.get('MaxAmount').disable();
    } else if (Form.get('MinAmount').value || Form.get('MaxAmount').value) {
      Form.get('FixAmount').setValue(null);
      Form.get('FixAmount').disable();
    } else {
      Form.get('FixAmount').enable();
      Form.get('MinAmount').enable();
      Form.get('MaxAmount').enable();
    }
  }

  setCountRules(Form) {
    if (Form.get('SuccessCardCount').value) {
      Form.get('PeriodCardCount').enable();
      if (!Form.get('PeriodCardCount').value) {
        Form.get('PeriodCardCount').setValue('Day');
      }
    } else if (!Form.get('FailedCardCount').value) {
      Form.get('PeriodCardCount').setValue(null);
      Form.get('PeriodCardCount').disable();
    }
    if (Form.get('FailedCardCount').value) {
      Form.get('PeriodCardCount').enable();
      if (!Form.get('PeriodCardCount').value) {
        Form.get('PeriodCardCount').setValue('Day');
      }
    } else if (!Form.get('SuccessCardCount').value) {
      Form.get('PeriodCardCount').setValue(null);
      Form.get('PeriodCardCount').disable();
    }
    if (Form.get('SuccessTerminalCount').value) {
      Form.get('PeriodTerminalCount').enable();
      if (!Form.get('PeriodTerminalCount').value) {
        Form.get('PeriodTerminalCount').setValue('Day');
      }
    } else if (!Form.get('FailedTerminalCount').value) {
      Form.get('PeriodTerminalCount').setValue(null);
      Form.get('PeriodTerminalCount').disable();
    }
    if (Form.get('FailedTerminalCount').value) {
      Form.get('PeriodTerminalCount').enable();
      if (!Form.get('PeriodTerminalCount').value) {
        Form.get('PeriodTerminalCount').setValue('Day');
      }
    } else if (!Form.get('SuccessTerminalCount').value) {
      Form.get('PeriodTerminalCount').setValue(null);
      Form.get('PeriodTerminalCount').disable();
    }
  }

  visible(Option, Prop, PropName, SearchValue) {
    const Value = PropName ? Option[PropName] : Prop ? Option[Prop] : Option;
    return Value.toLowerCase().includes(SearchValue.toLowerCase()) ? '' : 'none';
  }

  addOptionManual(control, options, value, prop) {
    value = value.trim();
    if (!value) return;
    options.unshift(prop ? {[prop]: value} : value);
    this.FormGroup.get(control).setValue(value);
  }

  // endregion

  // region Rules

  getBinInfo(bin: string) {
    if (bin.match(RegExp('^[0-9]{4,}$'))) {
      this.binsSubject.next(bin);
    }
  }

  getCardBanksInfo(value: string) {
    if (value.match(RegExp('^([a-zA-Z]+)$'))) {
      this.banksSubject.next(value);
    }
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

  // endregion

  ngOnDestroy(): void {
    this.registerCompletionItemProvider?.dispose();
    this.unsubscribe.complete();
  }

  addChip(control: any, event: MatChipInputEvent) {
    this.FormGroup.get(control).value.push(event.value);
    event.chipInput.clear();
  }

  removeChip(control: any, chip: any) {
    const index = this.FormGroup.get(control).value.indexOf(chip);
    if (index >= 0) {
      this.FormGroup.get(control).value.splice(index, 1);
    }
  }

  editorInit(editor: MonacoStandaloneCodeEditor) {
    if (this.additional['Errors']) {
        const markers = this.additional["Errors"].map((x: DiagnosticModel) => ({
          startLineNumber: x.StartLine,
          startColumn: x.StartColumn,
          endLineNumber: x.EndLine,
          endColumn: x.EndColumn,
          message: x.Message,
          severity: 8
        }));
        monaco.editor.setModelMarkers(editor.getModel(), 'errors', markers);
    }
  }
}

export interface DiagnosticModel {
  Text: string
  Message: string
  StartLine: number
  EndLine: number
  StartColumn: number
  EndColumn: number
}
