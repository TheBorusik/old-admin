import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, BillingInvoice, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {Currency, ReferencesService} from '../../../../_services/references/references.service';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-billing',
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.scss']
})
export class BillingComponent implements AfterViewInit {
  SelectedTab: string;

  Currencies: Currency[];
  Merchants: Merchant[];

  Invoices: any[] = [];
  displayedColumns: string[] = ['Id', 'DateTime', 'ExpiryDate', 'Amount', 'Currency', 'Status', 'Action'];
  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);

  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;
  message: string;
  files: any;

  sort: MatSort;
  paginator: MatPaginator;
  pageIndex = 0;
  pageSize: number;

  MerchantFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required]
  });
  PeriodDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate())), Validators.required]
  });

  constructor(public app: AppService, public adminArea: AdminAreaService, private sanitizer: DomSanitizer,
              private references: ReferencesService, private formBuilder: FormBuilder) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'billing';
    this.app.getStorage('BillingPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('BillingPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.pageIndex = this.paginator.pageIndex;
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

  ngAfterViewInit() {
    this.app.navigate('home/finance/billing');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        this.selectTab('Invoices');
        clearInterval(interval);
      }
    }, 100);
  }

  getReferences() {
    this.references.getCurrencies()
      .then(result => {
        this.Currencies = result;
      });
    this.adminArea.getMerchants()
      .then(result => {
        this.Merchants = result;
      });
  }

  selectTab(type: string) {
    this.message = 'Please enter the values and click the "Get" button';
    this.dataSource = new MatTableDataSource<any>([]);
    this.dataSource.sort = this.sort;
    this.selection.clear();
    this.SelectedTab = type;
    switch (type) {
      case 'Invoices': {
        if (!this.MerchantFilter.invalid) {
          this.getInvoices(false, this.paginator.pageSize + 1);
        }
        break;
      }
      default : {
        break;
      }
    }
  }

  getInvoices(More: boolean, Count: number) {
    this.message = 'Getting Data...';
    const MercId = this.MerchantFilter.get('MercId').value;
    const timeZone = -this.PeriodDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.PeriodDate.get('start').value.getFullYear(), this.PeriodDate.get('start').value.getMonth(), this.PeriodDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.PeriodDate.get('end').value.getFullYear(), this.PeriodDate.get('end').value.getMonth(), this.PeriodDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    let Id = undefined;
    if (More) {
      if (this.Invoices.length > 0) {
        Id = this.Invoices[this.Invoices.length - 1].Id;
      }
    } else {
      this.pageIndex = 0;
    }
    this.adminArea.getBillingInvoice(MercId, DateFrom, DateTo, Count, Id)
      .then(result => {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        result.forEach(item => {
          item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null;
          item.TTL = item.TTL ? new Date(item.TTL).toLocaleString('RU') : null;
          item.Amount = this.app.AmountFormatter(item.Currency)
            .format(item.Amount / Math.pow(10, item.MinorUnits));
        });
        if (More && result.length <= 0) {
          this.app.say('accent', 'No more entries');
          this.message = null;
        } else {
          if (More) {
            this.Invoices = this.Invoices.concat(result);
          } else {
            this.Invoices = result;
          }
          this.dataSource.data = this.Invoices;
        }
      })
      .catch(error => {
        this.message = error;
      });
  }

  addInvoice(Invoice?: BillingInvoice, files?) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create new Billing Invoice', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      MercId: [Invoice ? Invoice.MercId : '', Validators.required],
      Amount: [Invoice ? (Invoice.Amount / Math.pow(10, Invoice.MinorUnits)) : '', Validators.required],
      Currency: [Invoice ? Invoice.Currency : '', Validators.required],
      Ttl: [Invoice ? Invoice.Ttl : '', Validators.required],
      Description: [Invoice ? Invoice.Description : ''],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Merchant',
          control: 'MercId',
          options: this.Merchants,
          prop: 'Id',
          propName: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
        {
          type: 'date',
          label: 'Expiry Date',
          control: 'Ttl'
        }
      ],
      [
        {
          type: 'number',
          label: 'Amount',
          control: 'Amount'
        },
        {
          type: 'select',
          label: 'Currency',
          control: 'Currency',
          options: this.Currencies,
          prop: 'Code'
        }
      ],
      [
        {
          type: 'file',
          label: 'File',
          control: 'File',
        }
      ]
    ];
    if (files) {
      dialog.componentInstance.files = files;
      const file = files[0];
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        dialog.componentInstance.file = this.sanitizer.bypassSecurityTrustUrl(reader.result.toString());
      };
    }
    dialog.afterClosed()
      .subscribe(() => {
        const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
        if (dialog.componentInstance.Submit) {
          const newBillingInvoice = {
            ...dialog.componentInstance.FormGroup.value,
          };
          this.Currencies.forEach(currency => {
            if (currency.Code === newBillingInvoice.Currency) {
              newBillingInvoice.MinorUnits = currency.MinorUnits;
            }
          });
          newBillingInvoice.Amount = newBillingInvoice.Amount * Math.pow(10, newBillingInvoice.MinorUnits);
          if (files.length > 0) {
            this.adminArea.registerUploadFile(files[0].name)
              .then(fileId => {
                this.adminArea.sendFile(fileId, files)
                  .then(() => {
                    newBillingInvoice.Files = [{
                      StoreId: fileId,
                      FileName: files[0].name,
                      FileType: files[0].type,
                    }];
                    this.adminArea.addBillingInvoice(newBillingInvoice)
                      .then(() => {
                        this.app.say('primary', 'Invoice successfully created');
                        if (!this.MerchantFilter.invalid) {
                          this.getInvoices(false, this.paginator.pageSize + 1);
                        }
                      })
                      .catch(() => {
                        this.addInvoice(newBillingInvoice, files);
                      });
                  })
                  .catch(() => {
                    this.app.say('warn', 'Error: File not attached',
                      100, null, null, 'OK');
                    this.addInvoice(newBillingInvoice, files);
                  });
              });
          } else {
            this.addInvoice(newBillingInvoice);
            this.app.say('warn', 'Error: File is required', 100, null, null, 'OK');
          }
        }
      });
  }

  getInvoiceFile(Invoice: BillingInvoice) {
    this.adminArea.getBillingInvoiceFile(Invoice.Id).then(result => {
      if (result) {
        this.adminArea.getFile(result.FileLink);
      } else {
        this.app.say('warn', 'File not found');
      }
    });
  }

  setStatus(Invoice: BillingInvoice, Status: string) {
    const icon = Status === 'Paid' ? 'paid' : Status === 'Overdue' ? 'watch_later' : 'cancel';
    Invoice.Status = 'In Process';
    const dialog = this.app.dialogue('Templates', icon,
      `Set status "${Status}" for Invoice ${Invoice.Id}?`, null, null,
      {
        width: '40%',
        Theme: Status === 'Paid' ? 'accent' : Status === 'Overdue' ? 'primary' : 'warn',
        Submit: 'Yes'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.updateBillingInvoice(Invoice.Id, Status).then(result => {
          result.DateTime = result.DateTime ? new Date(result.DateTime).toLocaleString('RU') : null;
          result.TTL = result.TTL ? new Date(result.TTL).toLocaleString('RU') : null;
          result.Amount = this.app.AmountFormatter(result.Currency)
            .format(result.Amount / Math.pow(10, result.MinorUnits));
          Object.assign(Invoice, result);
        });
      } else {
        Invoice.Status = 'New';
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
