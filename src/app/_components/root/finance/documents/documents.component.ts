import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {
  Account,
  AccountDocument,
  AccountingType,
  AccountTransaction,
  AdminAreaService,
  Merchant
} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class DocumentsComponent implements AfterViewInit {
  objectKeys = Object.keys;
  Merchants: Merchant[] = [];
  AccountingTypes: AccountingType[] = [];
  Accounts: Account[] = [];
  DocumentsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate())), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });
  DocumentsFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required],
    AccountType: ['', Validators.required],
    AccountId: ['']
  });

  displayedColumns: string[] = ['Account', 'TransactionId', 'DocumentId', 'Direction', 'Delta', 'Currency', 'BalanceType', 'DateTime', 'Status', 'IsRevoked', 'Action'];

  AccountTransactions: AccountTransaction[] = [];
  AccountDocuments: AccountDocument[] = [];
  dataSource = new MatTableDataSource<AccountTransaction>(this.AccountTransactions);
  expandedTransaction: AccountTransaction | null;

  sort: MatSort;
  paginator: MatPaginator;
  pageIndex = 0;
  paginatorLength: number;
  pageSize: number;

  message = 'Please enter the values and click the "Get" button';

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'documents';
    this.app.getStorage('DocumentsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('sort', {static: false}) set Sort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
      this.app.dataSort(this.dataSource);
    }
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('DocumentsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.pageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/finance/documents');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchants();
        this.getAccountTypes();
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.admin.getMerchants()
      .then(result => {
        this.Merchants = result;
      })
      .catch(() => {
      });
  }

  getAccountTypes() {
    this.admin.getAccountingTypes()
      .then(result => {
        this.AccountingTypes = result;
      })
      .catch(() => {
      });
  }

  getAccounts(MercId: number) {
    this.admin.getAccountByOwner(MercId, true)
      .then(result => {
        this.Accounts = result;
      })
      .catch(() => {
      });
  }

  getDocuments(More: boolean, Count: number) {
    this.message = 'Getting Data...';
    const MercId = this.DocumentsFilter.get('MercId').value;
    const AccountType = this.DocumentsFilter.get('AccountType').value;
    const AccountId = this.DocumentsFilter.get('AccountId').value['AccountId'];
    const timeZone = -this.DocumentsDate.get('start').value.getTimezoneOffset() / 60;
    const Start = new Date(this.DocumentsDate.get('start').value.getFullYear(), this.DocumentsDate.get('start').value.getMonth(), this.DocumentsDate.get('start').value.getDate(), timeZone).toJSON();
    const End = new Date(this.DocumentsDate.get('end').value.getFullYear(), this.DocumentsDate.get('end').value.getMonth(), this.DocumentsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    let Id = undefined;
    if (More) {
      if (this.AccountTransactions.length > 0) {
        Id = this.AccountTransactions[this.AccountTransactions.length - 1].TransactionId;
      }
    } else {
      this.pageIndex = 0;
    }
    this.admin.getAccountingDocuments(MercId, AccountType, Start, End, AccountId, Count, Id)
      .then(result => {
        result.Transactions.forEach(item => {
          item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null;
          item.Amount = this.app.AmountFormatter(item.Currency).format(item.Amount / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          item.OldBalance = this.app.AmountFormatter(item.Currency).format(item.OldBalance / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          item.Delta = this.app.AmountFormatter(item.Currency).format(item.Delta / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
          item.NewBalance = this.app.AmountFormatter(item.Currency).format(item.NewBalance / Math.pow(10, item.MinorUnits ? item.MinorUnits : 0));
        });
        if (More && result.Transactions.length <= 0) {
          this.app.say('accent', 'No more entries');
          this.message = null;
        } else {
          if (More) {
            this.AccountDocuments = this.app.uniq_array(this.AccountDocuments.concat(result.Documents), 'DocumentId');
            this.AccountTransactions = this.AccountTransactions.concat(result.Transactions);
            this.message = null;
          } else {
            this.AccountDocuments = result.Documents;
            this.AccountTransactions = result.Transactions;
            this.paginatorLength = result.TotalCount;
            this.paginator.firstPage();
            this.paginator._intl.getRangeLabel = (page: number, pageSize: number, length: number) => {
              if (length == 0 || pageSize == 0) {
                return `0 of ${this.paginatorLength}`;
              }
              length = Math.max(length, 0);
              const startIndex = page * pageSize;
              const endIndex = startIndex < length ?
                Math.min(startIndex + pageSize, length) :
                startIndex + pageSize;
              return `${startIndex + 1} - ${endIndex} of ${this.paginatorLength}`;
            };
            this.message = result.Transactions.length <= 0 ? 'No Data. Please enter other values' : null;
          }
          this.dataSource.data = this.AccountTransactions;
        }
      })
      .catch(error => {
        this.message = error;
      });
  }

  filterAccounts(): Account[] {
    const AccountType = this.DocumentsFilter.get('AccountType').value;
    if (AccountType) {
      return this.Accounts.filter(account => account.AccountingType === AccountType);
    } else {
      return this.Accounts;
    }
  }

  expandTransaction(transaction: AccountTransaction | null) {
    this.expandedTransaction = transaction;
    if (this.expandedTransaction) {
      let Document = this.AccountDocuments.find(document => document.DocumentId === transaction.DocumentId);
      transaction['Document'] = Document;
      transaction['DocumentType'] = Document.DocumentType;
      do {
        Document = this.AccountDocuments.find(item => item.DocumentId === Document.OwnerId);
        if (Document) {
          transaction['DocumentType'] = Document.DocumentType + ' > ' + transaction['DocumentType'];
        }
      } while (Document?.OwnerId);
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
