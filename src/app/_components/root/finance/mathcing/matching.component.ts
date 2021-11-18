import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  AdminAreaService,
  LoaderProtocol,
  LoaderTransaction,
  Merchant,
  MerchantProtocol,
  MerchantTransaction,
  SummaryTransaction
} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {Currency, GateType, ReferencesService} from '../../../../_services/references/references.service';
import {animate, state, style, transition, trigger} from '@angular/animations';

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
  ],
})

export class MatchingComponent implements AfterViewInit {
  SelectedTab: string;
  gateProtocolColumns: string[] = ['Id', 'Gate', 'Source', 'DateTime', 'Status', 'Action'];
  gateTransactionColumns: string[] = [
    'BprDataId', 'Method', 'DateTime', 'OrderDate', 'GateOrderId', 'TransactionId',
    'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'
  ];
  merchantProtocolColumns: string[] = ['Id', 'RegistryDate', 'DateTime', 'Number', 'Status', 'LastActionId', 'Action'];
  merchantTransactionColumns: string[] = ['TransactionId', 'Gate', 'Method', 'RegistryDate', 'ExecDateTime', 'GateOrderId',
    'CardNumber', 'Mps', 'Amount', 'FeeAmount', 'Currency', 'Action'];
  summaryTransactionColumns: string[] = ['Gate', 'OperType', 'Amount', 'FeeAmount', 'Currency', 'RegistryDate', 'Action'];
  merchantActionColumns: string[] = ['Id', 'Working', 'DateTime', 'Status', 'Action'];

  dataSource = new MatTableDataSource<any>();

  gateProtocols: LoaderProtocol[];
  gateTransactions: LoaderTransaction[];
  merchantTransactions: MerchantTransaction[];
  merchantProtocols: MerchantProtocol[];
  summaryTransactions: SummaryTransaction[];

  expandedGateProtocol: LoaderProtocol | null;
  expandedMerchantProtocol: MerchantProtocol | null;
  expandedSummaryTransaction: SummaryTransaction | null;

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  @ViewChild(MatSort, {static: false}) sort: MatSort;
  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;
  message: string;
  files: any;
  Gates: GateType[];
  Currencies: Currency[];
  Merchants: Merchant[];
  DeepDays: number[];
  GateFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required],
    Type: ['Period', Validators.required]
  });
  GateTransactionFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required],
    Trim: ['All', Validators.required],
    RegistryDate: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 1)), Validators.required],
    DeepDays: [0, Validators.required]
  });
  MerchantTransactionFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required],
    Trim: ['All', Validators.required],
    RegistryDate: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 1)), Validators.required],
    DeepDays: [0, Validators.required]
  });
  MerchantFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required]
  });
  SummaryTransactionFilter: FormGroup = this.formBuilder.group({
    RegistryDate: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 1)), Validators.required],
    Gate: [],
    Currency: []
  });
  PeriodDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });

  constructor(public app: AppService, public adminArea: AdminAreaService, private reference: ReferencesService, private formBuilder: FormBuilder) {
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

  ngAfterViewInit() {
    this.app.navigate('home/finance/matching');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        this.selectTab('GateProtocol');
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    this.reference.getGateType()
      .then(result => {
        this.Gates = result;
      });
    this.reference.getCurrencies()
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
    const dialog = this.app.dialogue('Templates', 'attach_file', `Add matching file "${this.files[0].name}" ?`,
      null,
      null,
      {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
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
          options: this.Gates.map(value => value.Name)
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
        this.adminArea.registerUploadFile(this.files[0].name)
          .then(fileId => {
            this.adminArea.sendFile(fileId, this.files)
              .then(() => {
                const file = {
                  StoreId: fileId,
                  FileName: this.files[0].name,
                  FileType: this.files[0].name.slice(this.files[0].name.indexOf('.') + 1),
                  Description: null
                };
                this.adminArea.addLoadersFiles(Gate, DeepDays, RegistryDate, [file])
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
    this.dataSource = new MatTableDataSource<any>([]);
    this.SelectedTab = type;
    switch (type) {
      case 'GateProtocol': {
        if (!this.GateFilter.invalid && !this.PeriodDate.invalid) {
          this.getGateProtocols();
        }
        break;
      }
      case 'GateTransaction': {
        if (!this.GateTransactionFilter.invalid) {
          this.getGateTransactions();
        }
        break;
      }
      case 'MerchantProtocol': {
        if (!this.MerchantFilter.invalid && !this.PeriodDate.invalid) {
          this.getMerchantProtocols();
        }
        break;
      }
      case 'MerchantTransaction': {
        if (!this.MerchantTransactionFilter.invalid) {
          this.getMerchantsTransaction();
        }
        break;
      }
      case 'SummaryTransaction': {
        if (!this.SummaryTransactionFilter.invalid) {
          this.getSummaryTransaction();
        }
        break;
      }
      default : {
        break;
      }
    }
  }

  getGateProtocols() {
    this.message = 'Getting Data...';
    const Gate = this.GateFilter.get('Gate').value;
    const Type = this.GateFilter.get('Type').value;
    if (Type === 'Period') {
      const timeZone = -this.PeriodDate.get('start').value.getTimezoneOffset() / 60;
      const DateTo = new Date(this.PeriodDate.get('end').value.getFullYear(), this.PeriodDate.get('end').value.getMonth(), this.PeriodDate.get('end').value.getDate(), timeZone).toJSON();
      const DateFrom = new Date(this.PeriodDate.get('start').value.getFullYear(), this.PeriodDate.get('start').value.getMonth(), this.PeriodDate.get('start').value.getDate(), timeZone).toJSON();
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
          this.dataSource = new MatTableDataSource<LoaderProtocol>(this.gateProtocols);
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
          this.dataSource = new MatTableDataSource<LoaderProtocol>(this.gateProtocols);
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
    const DateTo = new Date(this.PeriodDate.get('end').value.getFullYear(), this.PeriodDate.get('end').value.getMonth(), this.PeriodDate.get('end').value.getDate(), timeZone).toJSON();
    const DateFrom = new Date(this.PeriodDate.get('start').value.getFullYear(), this.PeriodDate.get('start').value.getMonth(), this.PeriodDate.get('start').value.getDate(), timeZone).toJSON();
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
        this.dataSource = new MatTableDataSource<MerchantProtocol>(this.merchantProtocols);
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
          });
          this.gateTransactions = result;
          this.dataSource = new MatTableDataSource<LoaderTransaction>(this.gateTransactions);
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
          });
          this.gateTransactions = result;
          this.dataSource = new MatTableDataSource<LoaderTransaction>(this.gateTransactions);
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
          });
          this.merchantTransactions = result;
          this.dataSource = new MatTableDataSource<MerchantTransaction>(this.merchantTransactions);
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
          });
          this.merchantTransactions = result;
          this.dataSource = new MatTableDataSource<MerchantTransaction>(this.merchantTransactions);
        })
        .catch(error => {
          this.message = error;
        });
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
        this.dataSource = new MatTableDataSource<SummaryTransaction>(this.summaryTransactions);
      })
      .catch(error => {
        this.message = error;
      });
  }

  setType(Type: string) {
    if (Type === 'RegistryDate') {
      this.GateFilter.registerControl('RegistryDate', new FormControl(new Date(), Validators.required));
    } else {
      this.GateFilter.removeControl('RegistryDate');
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
}
