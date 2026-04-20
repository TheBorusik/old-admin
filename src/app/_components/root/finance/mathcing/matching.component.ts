import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  AdminAreaService,
  BprTemplate,
  LoaderProtocol,
  LoaderTransaction,
  Merchant,
  MerchantProtocol,
  MerchantTransaction,
  SummaryTransaction,
  Terminal
} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {Currency, GateType, ReferencesService, Type} from '../../../../_services/references/references.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {SelectionModel} from '@angular/cdk/collections';
import {ErrorOperation} from '../../../../_services/observer/observer.service';
import {MatStepper} from '@angular/material/stepper';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {filter, take} from 'rxjs/operators';
import {rules} from '../../work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-rules';
import CustomLanguage from '../../work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-lang';
import {
  getKeyWords,
  getSnippets,
  ReplaceProcess
} from '../../work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-snippets';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.component.html',
  styleUrls: ['./matching.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})

export class MatchingComponent implements OnInit, AfterViewInit, OnDestroy {
  ObjectKeys = Object.keys;
  SelectedTab: string;
  gateProtocolColumns: string[] = ['Id', 'Gate', 'Source', 'FileName', 'DateTime', 'Status', 'Action'];
  gateTransactionColumns: string[] = [
    'Select', 'BprDataId', 'Method', 'DateTime', 'OrderDate', 'GateTransactionId',
    'TransactionId', 'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'
  ];
  merchantProtocolColumns: string[] = ['Id', 'RegistryDate', 'DateTime', 'Number', 'Status', 'LastActionId', 'Action'];
  merchantTransactionColumns: string[] = ['Select', 'TransactionId', 'Gate', 'Method', 'RegistryDate', 'ExecDateTime', 'GateTransactionId',
    'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'];
  summaryTransactionColumns: string[] = ['Gate', 'OperType', 'Currency', 'RegistryDate', 'Amount', 'FeeAmount', 'Action'];
  merchantActionColumns: string[] = ['Id', 'Working', 'DateTime', 'Status', 'Action'];
  manualGateColumns: string[] = ['BprDataId', 'Method', 'GateTransactionId',
    'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'];
  manualMerchantColumns: string[] = ['TransactionId', 'Method', 'GateTransactionId',
    'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'];
  templatesColumns: string[] = ['Name', 'Gate', 'FileType', 'TerminalIds', 'Currencies', 'Action'];

  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);

  gateProtocols: LoaderProtocol[];
  gateTransactions: LoaderTransaction[];
  merchantTransactions: MerchantTransaction[];
  merchantProtocols: MerchantProtocol[];
  summaryTransactions: SummaryTransaction[];
  templates: BprTemplate[];

  expandedGateProtocol: LoaderProtocol | null;
  expandedMerchantProtocol: MerchantProtocol | null;
  expandedSummaryTransaction: SummaryTransaction | null;
  expandedTemplate: BprTemplate | null;

  paginator: MatPaginator;
  paginatorPageIndex = 0;
  pageSize: number;

  manualGateSource = new MatTableDataSource<any>();
  clickedGateTransactions = new Set<any>();

  manualMerchantSource = new MatTableDataSource<any>();
  clickedMerchantTransactions = new Set<any>();

  GateTransaction;
  MerchantTransaction;

  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: true
  };


  FileConfigureForm: FormGroup;
  RegistryConfigureForm: FormGroup;
  encodeList = ['ascii',
    'big5',
    'big5hkscs',
    'cp037',
    'cp273',
    'cp424',
    'cp437',
    'cp500',
    'cp720',
    'cp737',
    'cp775',
    'cp850',
    'cp852',
    'cp855',
    'cp856',
    'cp857',
    'cp858',
    'cp860',
    'cp861',
    'cp862',
    'cp863',
    'cp864',
    'cp865',
    'cp866',
    'cp869',
    'cp874',
    'cp875',
    'cp932',
    'cp949',
    'cp950',
    'cp1006',
    'cp1026',
    'cp1125',
    'cp1140',
    'cp1250',
    'cp1251',
    'cp1252',
    'cp1253',
    'cp1254',
    'cp1255',
    'cp1256',
    'cp1257',
    'cp1258',
    'cp65001',
    'euc-jp',
    'euc-jis-2004',
    'euc-jisx0213',
    'euc-kr',
    'gb2312',
    'gbk',
    'gb18030',
    'hz',
    'iso2022-jp',
    'iso2022-jp-1',
    'iso2022-jp-2',
    'iso2022-jp-2004',
    'iso2022-jp-3',
    'iso2022-jp-ext',
    'iso2022-kr',
    'latin-1',
    'iso8859-2',
    'iso8859-3',
    'iso8859-4',
    'iso8859-5',
    'iso8859-6',
    'iso8859-7',
    'iso8859-8',
    'iso8859-9',
    'iso8859-10',
    'iso8859-11',
    'iso8859-13',
    'iso8859-14',
    'iso8859-15',
    'iso8859-16',
    'johab',
    'koi8-r',
    'koi8-t',
    'koi8-u',
    'kz1048',
    'mac-cyrillic',
    'mac-greek',
    'mac-iceland',
    'mac-latin2',
    'mac-roman',
    'mac-turkish',
    'ptcp154',
    'shift-jis',
    'shift-jis-2004',
    'shift-jisx0213',
    'utf-32',
    'utf-32-be',
    'utf-32-le',
    'utf-16',
    'utf-16-be',
    'utf-16-le',
    'utf-7',
    'utf-8',
    'utf-8-sig'
  ];
  dateFormats = [
    'dd.MM.yyyy HH:mm:ss',
    'dd.MM.yyyy HH:mm',
    'dd.MM.yyyy'
  ];


  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;
  message: string;
  files: any;
  Gates: GateType[];
  Currencies: Currency[];
  Merchants: Merchant[];
  Terminals: Terminal[];
  Operations: Type[];
  DeepDays: number[];

  GateFiltrate;
  MercIdFiltrate;
  RegistryDateFiltrate = new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 1));
  DeepDaysFiltrate = 0;
  TrimFiltrate = 'All';
  CurrencyFiltrate;

  SummaryTransactionFilter: FormGroup = this.formBuilder.group({
    RegistryDate: [this.RegistryDateFiltrate, Validators.required],
    Gate: [],
    Currency: []
  });
  GateFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required],
    Type: ['RegistryDate', Validators.required],
    RegistryDate: [this.RegistryDateFiltrate, Validators.required]
  });
  GateTransactionFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required],
    Trim: ['All', Validators.required],
    RegistryDate: [this.RegistryDateFiltrate, Validators.required],
    DeepDays: [0, Validators.required]
  });
  MerchantFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required]
  });
  MerchantTransactionFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required],
    Trim: ['All', Validators.required],
    RegistryDate: [this.RegistryDateFiltrate, Validators.required],
    DeepDays: [0, Validators.required]
  });
  ManualMatchingFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required],
    MercId: ['', Validators.required],
    RegistryDate: [this.RegistryDateFiltrate, Validators.required],
    DeepDays: [0, Validators.required]
  });
  PeriodDate: FormGroup = this.formBuilder.group({
    start: [new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() - 1)), Validators.required],
    end: [new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() + 1)), Validators.required]
  });
  registerCompletionItemProvider;

  constructor(public app: AppService, public adminArea: AdminAreaService,
              private references: ReferencesService, private formBuilder: FormBuilder,
              private monacoLoaderService: MonacoEditorLoaderService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'matching';
    this.app.getStorage('MatchingPageSize')
      .then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('MatchingPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  @ViewChild('sort', {static: false}) set Sort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
      this.app.dataSort(this.dataSource);
    }
  }

  @ViewChild('manualGateSort', {static: false}) set manualGateSort(sort: MatSort) {
    if (sort) {
      this.manualGateSource.sort = sort;
      this.app.dataSort(this.manualGateSource);
    }
  }

  @ViewChild('manualMerchantSort', {static: false}) set manualMerchantSort(sort: MatSort) {
    if (sort) {
      this.manualMerchantSource.sort = sort;
      this.app.dataSort(this.manualMerchantSource);
    }
  }

  getTheme = () => this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark';

  monacoOptions = {
    theme: this.getTheme(),
    language: 'csharp',
    readOnly: false,
    minimap: {
      enabled: false
    },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    scrollbar: {
      vertical: 'hidden'
    },
    overviewRulerBorder: false,
    wordWrap: 'on'
  };

  ngOnInit() {
    this.firstFormGroup = this.formBuilder.group({
      firstCtrl: ['', Validators.required],
    });
    this.secondFormGroup = this.formBuilder.group({
      secondCtrl: ['', Validators.required],
    });
    this.setFilters();
    this.monacoLoaderService.isMonacoLoaded$.pipe(filter((isLoaded: boolean) => isLoaded), take(1)).subscribe(() => {
      monaco.editor.defineTheme(this.getTheme(),
        {
          base: this.getTheme(),
          inherit: true,
          rules,
          colors: {}
        });
      setTimeout(() => {
        this.updateMonaco('csharp');
      }, 500);
    });
  }

  updateMonaco(language) {
    monaco.languages.setMonarchTokensProvider(language, CustomLanguage);
    this.registerCompletionItemProvider = monaco.languages.registerCompletionItemProvider(language, {
      provideCompletionItems: function (model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };
        return {
          suggestions: [
            ...getSnippets(range),
            ...getKeyWords(range)
          ]
        };
      }
    });
    this.monacoOptions = {
      theme: this.getTheme(),
      language: language,
      readOnly: false,
      minimap: {
        enabled: false
      },
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      scrollbar: {
        vertical: 'hidden'
      },
      overviewRulerBorder: false,
      wordWrap: 'on'
    };
  }

  ngAfterViewInit() {
    this.app.navigate('home/finance/matching');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        this.selectTab('SummaryTransaction');
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    this.references.getGateType()
      .then(result => {
        this.Gates = result;
      });
    this.references.getCurrencies()
      .then(result => {
        this.Currencies = result;
      });
    this.adminArea.getMerchants()
      .then(result => {
        this.Merchants = result;
      });
    this.DeepDays = [];
    for (let i = 0; i < 100; i++) {
      this.DeepDays.push(i);
    }
  }

  addFile(event): void {
    if (event.target.files.length > 0) {
      this.files = [...event.target.files];
      event.target.value = [];
      this.sendFile();
    }
  }

  sendFile(): void {
    this.adminArea.addLoadersFilesRelatedData()
      .then((templates) => {
        const dialog = this.app.dialogue('Templates', 'attach_file', `Add matching file "${this.files[0].name}" ?`,
          null,
          null,
          {
            width: '40%',
            Theme: 'accent',
            Submit: 'Add'
          });
        dialog.componentInstance.FormGroup = this.app.formBuilder.group({
          Template: ['', Validators.required],
          DeepDays: ['', Validators.required],
          RegistryDate: ['', Validators.required]
        });
        dialog.componentInstance.FormFields = [
          [
            {
              type: 'select',
              label: 'Template',
              control: 'Template',
              options: templates,
              prop: 'Description',
              fullValue: true,
            },
            {
              type: 'select',
              label: 'Deep Days',
              control: 'DeepDays',
              options: this.DeepDays
            },
            {
              type: 'date',
              label: 'Registry Date',
              control: 'RegistryDate',
            },
          ]
        ];
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const Template = dialog.componentInstance.FormGroup.get('Template').value;
            const DeepDays = dialog.componentInstance.FormGroup.get('DeepDays').value;
            const date = dialog.componentInstance.FormGroup.get('RegistryDate').value;
            const timeZone = -date.getTimezoneOffset() / 60;
            const RegistryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), timeZone).toJSON();
            this.adminArea.registerUploadFile(this.files[0].name)
              .then(fileId => {
                this.adminArea.sendFile(fileId, this.files)
                  .then(() => {
                    this.adminArea.addLoadersFiles(Template.TemplateId, fileId, RegistryDate, this.files[0].name)
                      .then(() => {
                        this.app.say('accent', 'File loaded', 10);
                        this.files = null;
                      })
                      .catch();
                  })
                  .catch(error => {
                    this.app.say('warn', 'Error: ' + error.message,
                      100, null, null, 'OK');
                  });
              })
              .catch();
          } else {
            this.files = null;
          }
        });
      })
      .catch(() => {
      });


  }

  gateMatch() {
    const dialog = this.app.dialogue('Templates', 'published_with_changes', `Force launch matching" ?`,
      null,
      null,
      {
        width: '40%',
        Theme: 'accent',
        Submit: 'Check'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Gate: ['', Validators.required],
      DeepDays: ['', Validators.required],
      RegistryDate: ['', Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Gate',
          control: 'Gate',
          options: this.Gates.map(x => x.Name)
        },
        {
          type: 'select',
          label: 'Deep Days',
          control: 'DeepDays',
          options: this.DeepDays
        },
        {
          type: 'date',
          label: 'Registry Date',
          control: 'RegistryDate',
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Gate = dialog.componentInstance.FormGroup.get('Gate').value;
        const DeepDays = dialog.componentInstance.FormGroup.get('DeepDays').value;
        const date = dialog.componentInstance.FormGroup.get('RegistryDate').value;
        const timeZone = -date.getTimezoneOffset() / 60;
        const RegistryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), timeZone).toJSON();
        this.adminArea.gateMatch(Gate, DeepDays, RegistryDate)
          .then(() => {
            this.app.say('accent', 'Success', 10);
          })
          .catch(() => {
          });
      }
    });
  }


  checkResource() {
    const dialog = this.app.dialogue('Templates', 'published_with_changes', `Check resources for files and run matching" ?`,
      null,
      null,
      {
        width: '40%',
        Theme: 'accent',
        Submit: 'Check'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      DeepDays: ['', Validators.required],
      RegistryDate: ['', Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Deep Days',
          control: 'DeepDays',
          options: this.DeepDays
        },
        {
          type: 'date',
          label: 'Registry Date',
          control: 'RegistryDate',
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const DeepDays = dialog.componentInstance.FormGroup.get('DeepDays').value;
        const date = dialog.componentInstance.FormGroup.get('RegistryDate').value;
        const timeZone = -date.getTimezoneOffset() / 60;
        const RegistryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), timeZone).toJSON();
        this.adminArea.checkResourceLoaders(DeepDays, RegistryDate)
          .then(() => {
            this.app.say('accent', 'Success', 10);
          })
          .catch(() => {
          });
      }
    });
  }

  selectTab(type: string) {
    this.message = 'Please enter the values and click the "Get" button';
    this.gateProtocols = null;
    this.merchantProtocols = null;
    this.dataSource.data = [];
    this.selection.clear();
    this.SelectedTab = type;
    switch (type) {
      case 'SummaryTransaction': {
        this.SummaryTransactionFilter.get('Gate').setValue(this.GateFiltrate);
        this.SummaryTransactionFilter.get('Currency').setValue(this.CurrencyFiltrate);
        this.SummaryTransactionFilter.get('RegistryDate').setValue(this.RegistryDateFiltrate);
        if (!this.SummaryTransactionFilter.invalid) {
          this.getSummaryTransaction();
        }
        break;
      }
      case 'GateProtocol': {
        this.GateFilter.get('Gate').setValue(this.GateFiltrate);
        if (this.GateFilter.get('Type').value !== 'Period') {
          this.GateFilter.get('RegistryDate').setValue(this.RegistryDateFiltrate);
        } else {
          // this.PeriodDate.get('start').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() - 1)));
          // this.PeriodDate.get('end').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() + 1)));
        }
        if (!this.GateFilter.invalid && !this.PeriodDate.invalid) {
          this.getGateProtocols();
        }
        break;
      }
      case 'GateTransaction': {
        this.GateTransactionFilter.get('Gate').setValue(this.GateFiltrate);
        this.GateTransactionFilter.get('DeepDays').setValue(this.DeepDaysFiltrate);
        this.GateTransactionFilter.get('RegistryDate').setValue(this.RegistryDateFiltrate);
        this.GateTransactionFilter.get('Trim').setValue(this.TrimFiltrate);
        if (!this.GateTransactionFilter.invalid) {
          this.getGateTransactions();
        }
        break;
      }
      case 'MerchantProtocol': {
        this.MerchantFilter.get('MercId').setValue(this.MercIdFiltrate);
        // this.PeriodDate.get('start').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() - 1)));
        // this.PeriodDate.get('end').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() + 1)));
        if (!this.MerchantFilter.invalid && !this.PeriodDate.invalid) {
          this.getMerchantProtocols();
        }
        break;
      }
      case 'MerchantTransaction': {
        this.MerchantTransactionFilter.get('MercId').setValue(this.MercIdFiltrate);
        this.MerchantTransactionFilter.get('DeepDays').setValue(this.DeepDaysFiltrate);
        this.MerchantTransactionFilter.get('Trim').setValue(this.TrimFiltrate);
        this.MerchantTransactionFilter.get('RegistryDate').setValue(this.RegistryDateFiltrate);
        if (!this.MerchantTransactionFilter.invalid) {
          this.getMerchantsTransaction();
        }
        break;
      }
      case 'ManualMatching': {
        this.ManualMatchingFilter.get('MercId').setValue(this.MercIdFiltrate);
        this.ManualMatchingFilter.get('Gate').setValue(this.GateFiltrate);
        this.ManualMatchingFilter.get('DeepDays').setValue(this.DeepDaysFiltrate);
        this.ManualMatchingFilter.get('RegistryDate').setValue(this.RegistryDateFiltrate);
        if (!this.ManualMatchingFilter.invalid) {
          this.getManualTransactions();
        }
        break;
      }
      case 'Templates': {
        this.getTemplates();
        break;
      }
      default : {
        break;
      }
    }
  }

  getSummaryTransaction() {
    this.message = 'Getting Data...';
    const Gate = this.SummaryTransactionFilter.get('Gate').value;
    const Currency = this.SummaryTransactionFilter.get('Currency').value;
    const timeZone = -this.SummaryTransactionFilter.get('RegistryDate').value.getTimezoneOffset() / 60;
    const RegistryDate = new Date(this.SummaryTransactionFilter.get('RegistryDate').value.getFullYear(), this.SummaryTransactionFilter.get('RegistryDate').value.getMonth(), this.SummaryTransactionFilter.get('RegistryDate').value.getDate(), timeZone).toJSON();
    this.adminArea.getSummaryTransactions(RegistryDate, Gate, Currency)
      .then(result => {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        result.forEach(item => {
          item.RegistryDate = new Date(item.RegistryDate).toLocaleDateString('RU');
          item.OperType = item.OperType === 'P' ? item.OperType = 'Payin' : item.OperType === 'O' ? item.OperType = 'Payout' : item.OperType === 'R' ? item.OperType = 'Reversal' : item.OperType;
          let OurAmount = 0;
          let OurFeeAmount = 0;
          let ProviderAmount = 0;
          let ProviderFeeAmount = 0;
          item.Our.forEach(our => {
            OurAmount += our.Amount;
            OurFeeAmount += our.FeeAmount;
            our.Amount = this.app.AmountFormatter(item.Currency).format(our.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            our.FeeAmount = this.app.AmountFormatter(item.Currency).format(our.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          item.Provider.forEach(provider => {
            ProviderAmount += provider.Amount;
            ProviderFeeAmount += provider.FeeAmount;
            provider.Amount = this.app.AmountFormatter(item.Currency).format(provider.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            provider.FeeAmount = this.app.AmountFormatter(item.Currency).format(provider.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          item.Amount = this.app.AmountFormatter(item.Currency).format((OurAmount - ProviderAmount) / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          item.FeeAmount = this.app.AmountFormatter(item.Currency).format((OurFeeAmount - ProviderFeeAmount) / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
        });
        this.summaryTransactions = result;
        this.dataSource.data = this.summaryTransactions;
      })
      .catch(error => {
        this.message = error;
      });
  }

  getGateProtocols() {
    this.message = 'Getting Data...';
    const Gate = this.GateFilter.get('Gate').value;
    const Type = this.GateFilter.get('Type').value;
    if (Type === 'Period') {
      const timeZone = -this.PeriodDate.get('start').value.getTimezoneOffset() / 60;
      const DateFrom = new Date(this.PeriodDate.get('start').value.getFullYear(), this.PeriodDate.get('start').value.getMonth(), this.PeriodDate.get('start').value.getDate(), timeZone).toJSON();
      const DateTo = new Date(this.PeriodDate.get('end').value.getFullYear(), this.PeriodDate.get('end').value.getMonth(), this.PeriodDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
      this.adminArea.getLoadersProtocolByDate(Gate, DateTo, DateFrom)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.DateTime = new Date(item.DateTime).toLocaleString('RU');
            item.Protocols.forEach(protocol => {
              if (protocol) {
                protocol.DateTime = new Date(protocol.DateTime).toLocaleString('RU');
                protocol.RegistryDate ? protocol.RegistryDate = new Date(protocol.RegistryDate).toLocaleString('RU') : null;
              } else {
                item.Protocols = [];
              }
            });
          });
          this.gateProtocols = result;
          this.dataSource.data = this.gateProtocols;
        })
        .catch(error => {
          this.message = error;
        });
    } else {
      const timeZone = -this.GateFilter.get('RegistryDate').value.getTimezoneOffset() / 60;
      const RegistryDate = new Date(this.GateFilter.get('RegistryDate').value.getFullYear(), this.GateFilter.get('RegistryDate').value.getMonth(), this.GateFilter.get('RegistryDate').value.getDate(), timeZone).toJSON();
      this.adminArea.getLoadersProtocolByRegistryDate(Gate, RegistryDate)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.DateTime = new Date(item.DateTime).toLocaleString('RU');
            item.Protocols.forEach(protocol => {
              if (protocol) {
                protocol.DateTime = new Date(protocol.DateTime).toLocaleString('RU');
                protocol.RegistryDate ? protocol.RegistryDate = new Date(protocol.RegistryDate).toLocaleString('RU') : null;
              } else {
                item.Protocols = [];
              }
            });
          });
          this.gateProtocols = result;
          this.dataSource.data = this.gateProtocols;
        })
        .catch(error => {
          this.message = error;
        });
    }
  }

  getMerchantProtocols() {
    this.message = 'Getting Data...';
    const MercId = this.MerchantFilter.get('MercId').value;
    const timeZone = -this.PeriodDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.PeriodDate.get('start').value.getFullYear(), this.PeriodDate.get('start').value.getMonth(), this.PeriodDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.PeriodDate.get('end').value.getFullYear(), this.PeriodDate.get('end').value.getMonth(), this.PeriodDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    this.adminArea.registryMerchantsProtocol(MercId, DateTo, DateFrom)
      .then(result => {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        result.forEach(item => {
          item.DateTime = new Date(item.DateTime).toLocaleString('RU');
          item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
          item.Actions.forEach(action => {
            action.DateTime = new Date(action.DateTime).toLocaleString('RU');
            action.Protocols.forEach(protocol => {
              if (protocol) {
                protocol.DateTime = new Date(protocol.DateTime).toLocaleString('RU');
                protocol.RegistryDate ? protocol.RegistryDate = new Date(protocol.RegistryDate).toLocaleString('RU') : null;
              } else {
                action.Protocols = [];
              }
            });
          });
          item['dataSource'] = new MatTableDataSource<LoaderProtocol>(item.Actions);
        });
        this.merchantProtocols = result;
        this.dataSource.data = this.merchantProtocols;
      }).catch(error => {
      this.message = error;
    });
  }

  getGateTransactions() {
    this.message = 'Getting Data...';
    const Gate = this.GateTransactionFilter.get('Gate').value;
    const DeepDays = this.GateTransactionFilter.get('DeepDays').value;
    const Trim = this.GateTransactionFilter.get('Trim').value;
    const timeZone = -this.GateTransactionFilter.get('RegistryDate').value.getTimezoneOffset() / 60;
    const RegistryDate = new Date(this.GateTransactionFilter.get('RegistryDate').value.getFullYear(), this.GateTransactionFilter.get('RegistryDate').value.getMonth(), this.GateTransactionFilter.get('RegistryDate').value.getDate(), timeZone).toJSON();
    if (Trim === 'All') {
      this.adminArea.getLoadersAllData(Gate, DeepDays, RegistryDate)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.DateTime = new Date(item.DateTime).toLocaleString('RU');
            item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
            item.OrderDate = new Date(item.OrderDate).toLocaleString('RU');
            item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          this.gateTransactions = result;
          this.dataSource.data = this.gateTransactions;
        })
        .catch(error => {
          this.message = error;
        });
    } else {
      this.adminArea.getLoadersUnmatched(Gate, DeepDays, RegistryDate)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.DateTime = new Date(item.DateTime).toLocaleString('RU');
            item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
            item.OrderDate = new Date(item.OrderDate).toLocaleString('RU');
            item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          this.gateTransactions = result;
          this.dataSource.data = this.gateTransactions;
        })
        .catch(error => {
          this.message = error;
        });
    }
  }

  getMerchantsTransaction() {
    this.message = 'Getting Data...';
    const MercId = this.MerchantTransactionFilter.get('MercId').value;
    const DeepDays = this.MerchantTransactionFilter.get('DeepDays').value;
    const Trim = this.MerchantTransactionFilter.get('Trim').value;
    const timeZone = -this.MerchantTransactionFilter.get('RegistryDate').value.getTimezoneOffset() / 60;
    const RegistryDate = new Date(this.MerchantTransactionFilter.get('RegistryDate').value.getFullYear(), this.MerchantTransactionFilter.get('RegistryDate').value.getMonth(), this.MerchantTransactionFilter.get('RegistryDate').value.getDate(), timeZone).toJSON();
    if (Trim === 'All') {
      this.adminArea.getMerchantsAllData(MercId, DeepDays, RegistryDate)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.ExecDateTime = new Date(item.ExecDateTime).toLocaleString('RU');
            item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
            item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          this.merchantTransactions = result;
          this.dataSource.data = this.merchantTransactions;
        })
        .catch(error => {
          this.message = error;
        });
    } else {
      this.adminArea.getMerchantsUnmatched(MercId, DeepDays, RegistryDate)
        .then(result => {
          this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
          result.forEach(item => {
            item.ExecDateTime = new Date(item.ExecDateTime).toLocaleString('RU');
            item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
            item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          });
          this.merchantTransactions = result;
          this.dataSource.data = this.merchantTransactions;
        })
        .catch(error => {
          this.message = error;
        });
    }
  }

  getManualTransactions() {
    this.message = 'Getting Data...';
    const Gate = this.ManualMatchingFilter.get('Gate').value;
    const MercId = this.ManualMatchingFilter.get('MercId').value;
    const DeepDays = this.ManualMatchingFilter.get('DeepDays').value;
    const timeZone = -this.ManualMatchingFilter.get('RegistryDate').value.getTimezoneOffset() / 60;
    const RegistryDate = new Date(this.ManualMatchingFilter.get('RegistryDate').value.getFullYear(), this.ManualMatchingFilter.get('RegistryDate').value.getMonth(), this.ManualMatchingFilter.get('RegistryDate').value.getDate(), timeZone).toJSON();
    this.adminArea.getLoadersUnmatched(Gate, DeepDays, RegistryDate)
      .then(result => {
        result.forEach(item => {
          item.DateTime = new Date(item.DateTime).toLocaleString('RU');
          item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
          item.OrderDate = new Date(item.OrderDate).toLocaleString('RU');
          item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
        });
        this.gateTransactions = result;
        this.manualGateSource.data = this.gateTransactions;
        this.adminArea.getMerchantsUnmatched(MercId, DeepDays, RegistryDate)
          .then(result => {
            result.forEach(item => {
              item.ExecDateTime = item.ExecDateTime ? new Date(item.ExecDateTime).toLocaleString('RU') : null;
              item.RegistryDate = new Date(item.RegistryDate).toLocaleString('RU');
              item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
              item.FeeAmount = this.app.AmountFormatter(item.Currency).format(item.FeeAmount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
            });
            this.merchantTransactions = result.filter(transition => transition.Gate === Gate);
            this.manualMerchantSource.data = this.merchantTransactions;
            this.message = this.merchantTransactions.length <= 0 || this.gateTransactions.length <= 0 ? 'No Data. Please enter other values' : null;
          })
          .catch(error => {
            this.message = error;
          });
      })
      .catch(error => {
        this.message = error;
      });
  }

  setFilters() {
    //region Gate
    this.SummaryTransactionFilter.get('Gate').valueChanges.subscribe(value => {
      this.GateFiltrate = value;
    });
    this.GateFilter.get('Gate').valueChanges.subscribe(value => {
      this.GateFiltrate = value;
    });
    this.GateTransactionFilter.get('Gate').valueChanges.subscribe(value => {
      this.GateFiltrate = value;
    });
    this.ManualMatchingFilter.get('Gate').valueChanges.subscribe(value => {
      this.GateFiltrate = value;
    });
    // endregion
    // region MercId
    this.MerchantFilter.get('MercId').valueChanges.subscribe(value => {
      this.MercIdFiltrate = value;
    });
    this.MerchantTransactionFilter.get('MercId').valueChanges.subscribe(value => {
      this.MercIdFiltrate = value;
    });
    this.ManualMatchingFilter.get('MercId').valueChanges.subscribe(value => {
      this.MercIdFiltrate = value;
    });
    // endregion
    // region RegistryDate
    this.SummaryTransactionFilter.get('RegistryDate').valueChanges.subscribe(value => {
      this.RegistryDateFiltrate = value;
    });
    this.GateTransactionFilter.get('RegistryDate').valueChanges.subscribe(value => {
      this.RegistryDateFiltrate = value;
    });
    this.GateTransactionFilter.get('RegistryDate').valueChanges.subscribe(value => {
      this.RegistryDateFiltrate = value;
    });
    this.MerchantTransactionFilter.get('RegistryDate').valueChanges.subscribe(value => {
      this.RegistryDateFiltrate = value;
    });
    this.ManualMatchingFilter.get('RegistryDate').valueChanges.subscribe(value => {
      this.RegistryDateFiltrate = value;
    });
    // endregion
    // region DeepDays
    this.GateTransactionFilter.get('DeepDays').valueChanges.subscribe(value => {
      this.DeepDaysFiltrate = value;
    });
    this.MerchantTransactionFilter.get('DeepDays').valueChanges.subscribe(value => {
      this.DeepDaysFiltrate = value;
    });
    this.ManualMatchingFilter.get('DeepDays').valueChanges.subscribe(value => {
      this.DeepDaysFiltrate = value;
    });
    // endregion
    // region Trim
    this.GateTransactionFilter.get('Trim').valueChanges.subscribe(value => {
      this.TrimFiltrate = value;
    });
    this.MerchantTransactionFilter.get('Trim').valueChanges.subscribe(value => {
      this.TrimFiltrate = value;
    });
    // endregion

    // this.PeriodDate.get('start').valueChanges.subscribe(value => {
    //   this.RegistryDateFiltrate = new Date(value.getFullYear(), value.getMonth(), (value.getDate() + 1));
    // });
    // this.PeriodDate.get('end').valueChanges.subscribe(value => {
    //   this.RegistryDateFiltrate = new Date(value.getFullYear(), value.getMonth(), (value.getDate() + 1));
    // });
    this.SummaryTransactionFilter.get('Currency').valueChanges.subscribe(value => {
      this.CurrencyFiltrate = value;
    });
  }

  clearMatched() {
    switch (this.SelectedTab) {
      case 'GateTransaction': {
        if (this.selection.selected.length > 0) {
          const Ids: number[] = [];
          const Gate = this.GateTransactionFilter.get('Gate').value;
          this.selection.selected.forEach(item => {
            Ids.push(item.BprDataId);
          });
          this.adminArea.clearLoadersMatched(Ids, Gate)
            .then(() => {
              this.selection.clear();
              this.app.say('accent', 'Success', 10);
              this.getGateTransactions();
            })
            .catch(() => {

            });
        }
        break;
      }
      case 'MerchantTransaction': {
        if (this.selection.selected.length > 0) {
          const Ids: number[] = [];
          const MercId = this.MerchantTransactionFilter.get('MercId').value;
          this.selection.selected.forEach(item => {
            Ids.push(item.TransactionId);
          });
          this.adminArea.clearMerchantMatched(Ids, MercId)
            .then(() => {
              this.selection.clear();
              this.app.say('accent', 'Success', 10);
              this.getMerchantsTransaction();
            })
            .catch(() => {

            });
        }
        break;
      }
      default : {
        break;
      }
    }
  }

  matchedTransaction(stepper: MatStepper) {
    const Gate = this.ManualMatchingFilter.get('Gate').value;
    const BprDataId = this.firstFormGroup.get('firstCtrl').value;
    const TransactionId = this.secondFormGroup.get('secondCtrl').value;
    this.adminArea.setLoadersMatched(Gate, BprDataId, TransactionId)
      .then(() => {
        this.app.say('accent', 'Success', 10);
        this.getManualTransactions();
        stepper.reset();
      })
      .catch(() => {
        // this.getManualTransactions();
        // stepper.reset();
      });
  }

  setType(Type: string) {
    if (Type === 'RegistryDate') {
      this.GateFilter.registerControl('RegistryDate', new FormControl(this.RegistryDateFiltrate, Validators.required));
    } else {
      this.GateFilter.removeControl('RegistryDate');
      this.PeriodDate.get('start').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() - 1)));
      this.PeriodDate.get('end').setValue(new Date(this.RegistryDateFiltrate.getFullYear(), this.RegistryDateFiltrate.getMonth(), (this.RegistryDateFiltrate.getDate() + 1)));
    }
  }

  expandGateProtocol(protocol: LoaderProtocol | null) {
    this.expandedGateProtocol = protocol;
  }

  expandMerchantProtocol(protocol: MerchantProtocol | null) {
    this.expandedMerchantProtocol = protocol;
  }

  expandSummaryTransaction(transaction: SummaryTransaction | null) {
    this.expandedSummaryTransaction = transaction;
  }

  applyFilter(event: Event, type?: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    if (type === 'actions') {
      this.expandedMerchantProtocol['dataSource'].filter = filterValue.trim().toLowerCase();
    } else if (type === 'manualMerchant') {
      this.manualMerchantSource.filter = filterValue.trim().toLowerCase();
    } else if (type === 'manualGate') {
      this.manualGateSource.filter = filterValue.trim().toLowerCase();
    } else {
      this.dataSource.filter = filterValue.trim().toLowerCase();
      if (this.expandedMerchantProtocol['dataSource']) {
        this.expandedMerchantProtocol['dataSource'].filter = '';
      }
    }
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  isAllSelected(source: MatTableDataSource<ErrorOperation>) {
    const numSelected = this.selection.selected.length;
    const numRows = source.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle(source: MatTableDataSource<ErrorOperation>) {
    this.isAllSelected(source) ?
      this.selection.clear() :
      source.filteredData.forEach(row => this.selection.select(row));
  }

  checkboxLabel(source: MatTableDataSource<ErrorOperation>, row?: ErrorOperation): string {
    if (!row) {
      return `${this.isAllSelected(source) ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.AdapterType + 1}`;
  }

  // region BprTemplates
  getTemplates() {
    this.message = 'Getting Data...';
    this.adminArea.getTerminals().then(terminals => {
      this.references.getOperationType().then(resolve => {
        this.Terminals = terminals;
        this.Operations = resolve.Operations;
        this.adminArea.getAllBprTemplate()
          .then(result => {
            result.forEach(item => {
              item.Summary = JSON.stringify({...item}, null, 2);
              item.FileType = item.FileType.toUpperCase();
              item.Terminals = [];
              item.TerminalIds.forEach(id => {
                terminals.forEach(terminal => {
                  if (id === terminal.Id) {
                    item.Terminals.push(terminal);
                  }
                });
              });
            });
            this.templates = result;
            this.dataSource.data = this.templates;
            this.message = this.templates.length <= 0 || this.templates.length <= 0 ? 'No Data. Please enter other values' : null;
          })
          .catch(error => {
            this.message = error;
          });
      });
    });
  }

  addTemplate(newTemplate?: BprTemplate) {
    this.references.getGateType()
      .then(Gates => {
        const dialog = this.app.dialogue('Templates', 'add_circle',
          'Create new Matching Template', null, null, {
            width: '40%',
            Theme: 'accent',
            Submit: 'Create'
          });
        dialog.componentInstance.FormGroup = this.app.formBuilder.group({
          Name: [newTemplate ? newTemplate.Name : '', Validators.required],
          Gate: [newTemplate ? newTemplate.Gate : '', Validators.required],
          FileType: [newTemplate ? newTemplate.FileType : '', Validators.required],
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
              label: 'Gate',
              control: 'Gate',
              options: Gates,
              prop: 'Name'
            },
            {
              type: 'select',
              label: 'File Type',
              control: 'FileType',
              options: ['TXT', 'XLS']
            },
          ]
        ];
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const newTemplate = {
              ...dialog.componentInstance.FormGroup.value,
              TerminalIds: [],
              Currencies: [],
              FileConfigure: {},
              RegistryConfigure: {
                Type: '',
                AmountUnits: 'Minor',
                TimeZone: '',
                IsPartial: false,
                PreprocessRowSkipScript: '',
                BreakProcessScript: '',
                PostprocessRowSkipScript: ''
              },
              Properties: [],
              OperTypes: []
            } as BprTemplate;
            if (newTemplate.FileType === 'TXT') {
              newTemplate.FileConfigure = {
                RegExpr: '^.*$',
                Path: '\\provider\\',
                Encoding: 'UTF-8',
                Separators: [';'],
                DateFormats: ['dd.MM.yyyy HH:mm:ss'],
              };
            } else if (newTemplate.FileType === 'XLS') {
              newTemplate.FileConfigure = {
                RegExpr: '^.*$',
                Path: '\\provider\\',
                WorksheetPosition: 0
              };
            }
            this.adminArea.addBprTemplate(newTemplate).then(() => {
              this.getTemplates();
            }).catch(() => {
              this.addTemplate(newTemplate);
            });
          }
        });
      });
  }

  addTerminalTemplate(Template: BprTemplate) {
    this.adminArea.getTerminals().then(terminals => {
      const dialog = this.app.dialogue('Templates', Template.TerminalIds.length > 0 ? 'edit_note' : 'add_circle',
        `Add or update Terminals for Template "${Template.Name}"`, null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Confirm'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        TerminalIds: [Template.TerminalIds]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Terminals',
            control: 'TerminalIds',
            options: terminals.filter(terminal => terminal.Gate === Template.Gate),
            multiple: true,
            prop: 'Id',
            propName: 'Name'
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const updateTemplate = {
            ...Template,
            ...dialog.componentInstance.FormGroup.value
          };
          this.updateTemplate(updateTemplate);
        }
      });
    });
  }

  addCurrenciesTemplate(Template: BprTemplate) {
    this.references.getCurrencies().then(currencies => {
      const dialog = this.app.dialogue('Templates', Template.Currencies.length > 0 ? 'edit_note' : 'add_circle',
        `Add or update Currencies for Template "${Template.Name}"`, null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Confirm'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Currencies: [Template.Currencies]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Currencies',
            control: 'Currencies',
            options: currencies,
            multiple: true,
            prop: 'Code'
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const updateTemplate = {
            ...Template,
            ...dialog.componentInstance.FormGroup.value
          };
          this.updateTemplate(updateTemplate);
        }
      });
    });
  }

  addTemplateProperty(Template: BprTemplate) {
    const propertyForm = this.formBuilder.group({
      PropName: [null, Validators.required],
      IsCalculate: [false, Validators.required],
      Column: [null],
      PropType: [null],
      Script: [null],
    });
    propertyForm.valueChanges.subscribe(x => {
      if (!propertyForm.invalid) {
        this.updateTemplateProperty(Template);
      }
    });
    Template.PropertiesFormGroups.push(propertyForm);
  }

  addTemplateOperation(Template: BprTemplate) {
    const operationForm = this.formBuilder.group({
      OperType: [null, Validators.required],
      Order: [null, Validators.required],
      Script: [null],
      Mapping: this.formBuilder.group({
        GateTransactionId: [null, Validators.required],
        OrderDate: [null, Validators.required],
        ExecDate: [null, Validators.required],
        OrderId: [null, Validators.required],
        CardNumber: [null, Validators.required],
        Mps: [null, Validators.required],
        Amount: [null, Validators.required],
        Currency: [null, Validators.required],
        FeeAmount: [null, Validators.required],
        TerminalId: [null, Validators.required],
      }),
    });
    operationForm.valueChanges.subscribe(x => {
      if (!operationForm.invalid) {
        this.updateTemplateOperation(Template);
      }
    });
    Template.OperationsFormGroups.push(operationForm);
  }

  removeTemplateProperty(Template: BprTemplate, propertyForm: FormGroup) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Property ${propertyForm.value.PropName} ?`,
      '* after that, all mapping for the selected Property will become incorrect!',
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        Template.PropertiesFormGroups.forEach((property, i) => {
          if (property === propertyForm) {
            Template.PropertiesFormGroups.splice(i, 1);
            this.updateTemplateProperty(Template);
          }
        });
      }
    });
  }

  removeTemplateOperation(Template: BprTemplate, operationForm: FormGroup) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Operation Type ${operationForm.value.OperType} ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        Template.OperationsFormGroups.forEach((operation, i) => {
          if (operation === operationForm) {
            Template.OperationsFormGroups.splice(i, 1);
            this.updateTemplateOperation(Template);
          }
        });
      }
    });
  }

  expandTemplate(Template: BprTemplate | null) {
    this.expandedTemplate = Template;
    this.FileConfigureForm = null;
    if (this.expandedTemplate) {
      if (this.expandedTemplate.FileType.toUpperCase() === 'TXT') {
        this.FileConfigureForm = this.formBuilder.group({
          RegExpr: [this.expandedTemplate.FileConfigure.RegExpr, Validators.required],
          RegExpExample: [this.expandedTemplate.FileConfigure.RegExpExample, Validators.required],
          Path: [this.expandedTemplate.FileConfigure.Path, Validators.required],
          Encoding: [this.expandedTemplate.FileConfigure.Encoding, Validators.required],
          Separators: [this.expandedTemplate.FileConfigure.Separators.join(), Validators.required],
          DateFormats: [this.expandedTemplate.FileConfigure.DateFormats, Validators.required],
        });
      } else if (this.expandedTemplate.FileType.toUpperCase() === 'XLS') {
        this.FileConfigureForm = this.formBuilder.group({
          RegExpr: [this.expandedTemplate.FileConfigure.RegExpr, Validators.required],
          RegExpExample: [this.expandedTemplate.FileConfigure.RegExpExample, Validators.required],
          Path: [this.expandedTemplate.FileConfigure.Path, Validators.required],
          WorksheetPosition: [this.expandedTemplate.FileConfigure.WorksheetPosition, Validators.required],
        });
      }
      this.RegistryConfigureForm = this.formBuilder.group({
        Type: [this.expandedTemplate.RegistryConfigure.Type],
        AmountUnits: [this.expandedTemplate.RegistryConfigure.AmountUnits, Validators.required],
        TimeZone: [this.expandedTemplate.RegistryConfigure.TimeZone],
        IsPartial: [this.expandedTemplate.RegistryConfigure.IsPartial, Validators.required],
        PreprocessRowSkipScript: [this.expandedTemplate.RegistryConfigure.PreprocessRowSkipScript],
        BreakProcessScript: [this.expandedTemplate.RegistryConfigure.BreakProcessScript],
        PostprocessRowSkipScript: [this.expandedTemplate.RegistryConfigure.PostprocessRowSkipScript]
      });
      if (Template.Configured) {
        this.FileConfigureForm.disable();
        this.RegistryConfigureForm.disable();
        this.monacoOptions.readOnly = true;
      } else {
        this.FileConfigureForm.valueChanges.subscribe(x => {
          if (!this.FileConfigureForm.invalid) {
            const updateTemplate = {
              ...Template,
              FileConfigure: this.FileConfigureForm.value
            };
            updateTemplate.FileConfigure.Separators = [updateTemplate.FileConfigure.Separators];
            this.updateTemplate(updateTemplate);
          }
        });
        this.RegistryConfigureForm.valueChanges.subscribe(x => {
          if (!this.FileConfigureForm.invalid) {
            const updateTemplate = {
              ...Template,
              RegistryConfigure: this.RegistryConfigureForm.value
            };
            this.updateTemplate(updateTemplate);
          }
        });
        this.monacoOptions.readOnly = false;
      }
      Template.PropertiesFormGroups = [];
      Template.Properties.forEach(property => {
        const propertyForm = this.formBuilder.group({
          PropName: [property.PropName, Validators.required],
          IsCalculate: [property.IsCalculate, Validators.required],
          Column: [property.Column],
          PropType: [property.PropType],
          Script: [property.Script],
        });
        if (Template.Configured) {
          propertyForm.disable();
        } else {
          propertyForm.valueChanges.subscribe(x => {
            if (!propertyForm.invalid) {
              this.updateTemplateProperty(Template);
            }
          });
        }
        Template.PropertiesFormGroups.push(propertyForm);
      });
      Template.OperationsFormGroups = [];
      Template.OperTypes.forEach(operation => {
        const operationForm = this.formBuilder.group({
          OperType: [operation.OperType, Validators.required],
          Order: [operation.Order, Validators.required],
          Script: [operation.Script],
          Mapping: this.formBuilder.group({
            GateTransactionId: [operation.Mapping.GateTransactionId, Validators.required],
            OrderDate: [operation.Mapping.OrderDate, Validators.required],
            ExecDate: [operation.Mapping.ExecDate, Validators.required],
            OrderId: [operation.Mapping.OrderId, Validators.required],
            CardNumber: [operation.Mapping.CardNumber, Validators.required],
            Mps: [operation.Mapping.Mps, Validators.required],
            Amount: [operation.Mapping.Amount, Validators.required],
            Currency: [operation.Mapping.Currency, Validators.required],
            FeeAmount: [operation.Mapping.FeeAmount, Validators.required],
            TerminalId: [operation.Mapping.TerminalId, Validators.required],
          }),
        });
        if (Template.Configured) {
          operationForm.disable();
        } else {
          operationForm.valueChanges.subscribe(x => {
            if (!operationForm.invalid) {
              this.updateTemplateOperation(Template);
            }
          });
        }
        Template.OperationsFormGroups.push(operationForm);
      });
    }
  }

  updateTemplateProperty(Template: BprTemplate) {
    const Properties = [];
    Template.PropertiesFormGroups.forEach(propertyForm => {
      if (!propertyForm.value.IsCalculate) {
        delete propertyForm.value.Script;
      } else {
        delete propertyForm.value.Column;
      }
      if (!propertyForm.invalid) {
        Properties.push(propertyForm.value);
      }
    });
    Template.Properties = Properties;
    const updateTemplate = {
      ...Template,
    };
    this.updateTemplate(updateTemplate);
  }

  updateTemplateOperation(Template: BprTemplate) {
    const Operations = [];
    Template.OperationsFormGroups.forEach(operationForm => {
      if (!operationForm.get('OperType').invalid) {
        Operations.push(operationForm.value);
      }
    });
    Template.OperTypes = Operations;
    const updateTemplate = {
      ...Template,
    };
    this.updateTemplate(updateTemplate);
  }

  updateTemplate(Template: BprTemplate) {
    delete Template.Terminals;
    delete Template.PropertiesFormGroups;
    delete Template.OperationsFormGroups;
    delete Template.Summary;
    this.adminArea.updateBprTemplate(Template).then(result => {
      this.templates.forEach(item => {
        if (result.Name === item.Name) {
          result.Summary = JSON.stringify({...result}, null, 2);
          result.FileType = result.FileType.toUpperCase();
          result.Terminals = [];
          result.TerminalIds.forEach(id => {
            this.Terminals.forEach(terminal => {
              if (id === terminal.Id) {
                result.Terminals.push(terminal);
              }
            });
          });
          Object.assign(item, result);
        }
      });
    });
  }

  validateTemplate(Template: BprTemplate) {
    this.adminArea.validateBprTemplate(Template.Name)
      .then(result => {
        if (result.length > 0) {
          this.app.say('warn', result[0].Code + ': ' + result[0].Description, 100, null, null, 'OK');
          Template.Configured = false;
        } else {
          this.app.say('accent', 'Validate Success');
        }
      })
      .catch(error => {
        this.message = error;
      });
  }

  activateTemplate(Template: BprTemplate) {
    const enabled = Template.Configured;
    const lastExpanded = this.expandedTemplate;
    if (lastExpanded?.Name === Template.Name) {
      this.expandTemplate(null);
    }
    this.adminArea.changeActivityBprTemplate(Template.Name)
      .then(result => {
        Template.Configured = result.Configured;
        if (lastExpanded?.Name === Template.Name) {
          this.expandTemplate(Template);
        }
      })
      .catch(() => {
        Template.Configured = enabled;
        this.validateTemplate(Template);
        if (lastExpanded?.Name === Template.Name) {
          this.expandTemplate(Template);
        }
      });
  }

  // endregion

  // region Chips

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, formGroup: FormGroup, control: string) {
    const list = [...formGroup.get(control).value];
    this.removeFirst(list, value);
    formGroup.controls[control].setValue(list);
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
  }
}
