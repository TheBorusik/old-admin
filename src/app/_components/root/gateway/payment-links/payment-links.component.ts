import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Merchant, PaymentLink, Transaction} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {PaymentMethod, ReferencesService} from '../../../../_services/references/references.service';

@Component({
  selector: 'app-payment-links',
  templateUrl: './payment-links.component.html',
  styleUrls: ['./payment-links.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class PaymentLinksComponent implements OnInit, AfterViewInit {
  PaymentLinks: PaymentLink[] = [];
  dataSource = new MatTableDataSource<PaymentLink>(this.PaymentLinks);
  displayedColumns: string[] = ['Id', 'Name', 'Website', 'CreatedDate', 'ExpiryDate', 'Amount',
    'Currency', 'PaymentMethods', 'Status', 'Action'];
  transactionColumns = ['DateTime', 'OrderId', 'Website', 'TransactionMethod', 'State', 'TransactionType',
    'CardNumber', 'Amount', 'Currency', 'Action'];
  expandedLink: PaymentLink | null;

  PaymentLinksFilter: FormGroup = this.formBuilder.group({
    MercId: [null, Validators.required],
    AuthId: [null]
  });
  PaymentLinksDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });

  Merchants: Merchant[] = [];
  PaymentMethods: PaymentMethod[] = [];
  Websites: { AuthId: number; Name: string; }[];

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  message: string = 'Please enter the values and click the "Get" button';

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'links';
    this.app.getStorage('LinksPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('LinksPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/payment_links');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getMerchants()
          .then(result => {
            this.Merchants = result;
          })
          .catch(() => {
          });
        this.references.getAllPaymentMethodTypes().then(result => {
          this.PaymentMethods = result;
        });
        clearInterval(interval);
      }
    }, 100);
  }

  getWebsites() {
    this.PaymentLinksFilter.get('AuthId').setValue(null);
    const MercId = this.PaymentLinksFilter.value.MercId;
    this.admin.getMerchantAuth(MercId).then(result => {
      this.Websites = result;
      this.getLinks(false);
    }).catch(() => {
      this.Websites = [];
      this.getLinks(false);
    });
  }

  getLinks(More: boolean) {
    const MercId = this.PaymentLinksFilter.get('MercId').value;
    const AuthId = this.PaymentLinksFilter.get('AuthId').value;
    const timeZone = -this.PaymentLinksDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.PaymentLinksDate.get('start').value.getFullYear(), this.PaymentLinksDate.get('start').value.getMonth(), this.PaymentLinksDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.PaymentLinksDate.get('end').value.getFullYear(), this.PaymentLinksDate.get('end').value.getMonth(), this.PaymentLinksDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Count = this.pageSize + 1;
    let Id = null;
    if (More) {
      if (this.PaymentLinks.length > 0) {
        Id = this.PaymentLinks[this.PaymentLinks.length - 1].Id;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    this.admin.getPaymentLinks(MercId, AuthId, DateFrom, DateTo, Count, Id).then(result => {
      result.forEach(item => {
        item.CreatedDate = new Date(item.CreatedDate).toLocaleString('RU');
        item.ExpiryDate = new Date(item.ExpiryDate).toLocaleString('RU');
        item.Amount = this.app.AmountFormatter(item.Currency.Code).format(item.Amount / Math.pow(10, item.Currency.MinorUnits ? item.Currency.MinorUnits : 0));
        const site = this.Websites.find(value => value.AuthId === item.AuthId);
        item['Website'] = site.AuthId + ' - ' + site.Name;
        item.PaymentMethods = item.PaymentMethods.map(value => this.PaymentMethods.find(method => method.Id === value).Name);
      });
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
      }
      if (More) {
        this.message = null;
        this.PaymentLinks = this.PaymentLinks.concat(result);
      } else {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        this.PaymentLinks = result;
      }
      this.dataSource = new MatTableDataSource<PaymentLink>(this.PaymentLinks);
    });
  }

  expandLink(link: PaymentLink | null) {
    this.expandedLink = link;
    if (this.expandedLink) {
      this.expandedLink.expandedTransaction = null;
      this.admin.getPaymentLinkTransactions(link.Id).then(result => {
        this.expandedLink.TransactionSource = new MatTableDataSource<Transaction>(result);
      });
    }
  }

  expandTransaction(transactions: Transaction | null) {
    this.expandedLink.expandedTransaction = transactions;
    if (this.expandedLink.expandedTransaction) {
      this.expandedLink.expandedTransaction.Details = null;
      this.admin.GetOrderDetails(transactions.TransactionId, transactions.Place).then(result => {
        result.Details.forEach(item => {
          switch (item.Type) {
            case 'date' : {
              item.Value = item.Value ? new Date(item.Value).toLocaleString('RU') : null;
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
          if (item.Name === 'Additional info') {
            transactions.AdditionalInfo = item;
          }
        });
        transactions.Details = result.Details;
      }).catch(() => {
        transactions.Details = [];
      });
    }
  }

  applyFilter(event?: Event) {
    const filterValue = event ? (event.target as HTMLInputElement).value.toLowerCase() : '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
