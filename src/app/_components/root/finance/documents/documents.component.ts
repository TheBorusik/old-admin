import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {Account, AccountingType, AdminAreaService, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.scss']
})
export class DocumentsComponent implements AfterViewInit {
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
    AccountId: [''],
    Count: ['100'],
  });

  displayedColumns: string[] = ['AccountId', 'AccountType', 'MercId', 'Name', 'Currency', 'RestAmount', 'ExecutiveAmount', 'Action'];
  dataSource = new MatTableDataSource<any>([]);

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'documents';
    this.app.getStorage('DocumentsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('DocumentsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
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

  getDocuments() {
    const MercId = this.DocumentsFilter.get('MercId').value;
    const AccountType = this.DocumentsFilter.get('AccountType').value;
    const AccountId = this.DocumentsFilter.get('AccountId').value['AccountId'];
    const Count = Number(this.DocumentsFilter.get('Count').value);
    const timeZone = -this.DocumentsDate.get('start').value.getTimezoneOffset() / 60;
    const Start = new Date(this.DocumentsDate.get('start').value.getFullYear(), this.DocumentsDate.get('start').value.getMonth(), this.DocumentsDate.get('start').value.getDate(), timeZone).toJSON();
    const End = new Date(this.DocumentsDate.get('end').value.getFullYear(), this.DocumentsDate.get('end').value.getMonth(), this.DocumentsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Id = undefined;
    this.admin.getAccountingDocuments(MercId, AccountType, Start, End, AccountId, Count, Id)
      .then(result => {
        console.log(result);
      })
      .catch(() => {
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
}
