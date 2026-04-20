import {Component, ViewChild} from '@angular/core';
import {AdminAreaService, AuthMethod, GateTransaction} from '../../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {AppService} from '../../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {TransactionsComponent} from '../transactions.component';

@Component({
  selector: 'app-gate-transactions',
  templateUrl: './gate-transactions.component.html',
  styleUrls: ['./gate-transactions.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class GateTransactionsComponent {
  message: string;
  Completed: boolean = true;

  GateTransactions: GateTransaction[] = [];

  dataSourceColumns: string[] = ['Gate', 'MercId', 'TerminalId', 'TransactionId', 'ProcessId', 'ContinueProcessId',
    'MethodName', 'Type', 'TimeStamp', 'Status', 'Action'];
  dataSource = new MatTableDataSource<GateTransaction>(this.GateTransactions);
  expandedTransaction: GateTransaction | null;

  TransactionsFilter: FormGroup = this.formBuilder.group({
    Gate: [null],
    MercId: [null],
    TerminalId: [null],
    TransactionId: [null],
    UId: [null],
    OperationId: [null],
    ProcessId: [null],
    ContinueProcessId: [null],
    MethodName: [null],
    Type: [null],
    Status: [null],
    ErrorCode: [null],
    TimeStamp: [null],
  });

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, public transactions: TransactionsComponent) {
    this.app.getStorage('GateTransactionsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.paginator.page.subscribe(() => {
        this.pageSize = this.paginator.pageSize;
        this.app.setStorage('GateTransactionsPageSize', this.paginator.pageSize);
        if (this.paginator.pageIndex > 0) {
          this.paginatorPageIndex = this.paginator.pageIndex;
        }
        this.dataSource.paginator = this.paginator;
      });
    }
  }

  ngAfterViewInit() {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTransactions(false);
        clearInterval(interval);
      }
    }, 100);
  }

  getTransactions(More?: boolean) {
    this.message = 'Getting Data...';
    const Count = this.paginator.pageSize + 1;
    const Filters = [];
    Object.keys(this.TransactionsFilter.value).forEach(key => {
      if (this.TransactionsFilter.value[key]) {
        const filter = {
          Name: key,
          Value: null,
          ComparisonOperator: 'Equal'
        };
        switch (key) {
          case 'TimeStamp' : {
            const timeZone = -this.TransactionsFilter.value[key].getTimezoneOffset() / 60;
            const from = new Date(this.TransactionsFilter.value[key].getFullYear(), this.TransactionsFilter.value[key].getMonth(), this.TransactionsFilter.value[key].getDate(), timeZone).toJSON();
            const to = new Date(this.TransactionsFilter.value[key].getFullYear(), this.TransactionsFilter.value[key].getMonth(), this.TransactionsFilter.value[key].getDate() + 1, timeZone).toJSON();
            filter.Value = [from.slice(0, 10), to.slice(0, 10)];
            filter.ComparisonOperator = 'Between';
            break;
          }
          default : {
            filter.Value = this.TransactionsFilter.value[key];
            break;
          }
        }
        Filters.push(filter);
      }
    });


    let StartDate = null;
    if (More) {
      if (this.GateTransactions.length > 0) {
        StartDate = this.GateTransactions[this.GateTransactions.length - 1].TimeStamp;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    if (this.Completed) {
      this.admin.getGateCompletedTransactions(Count, Filters, StartDate).then(result => {
        if (More && result.GateTransaction.length <= 0) {
          this.app.say('accent', 'No more entries');
        } else {
          if (More) {
            this.GateTransactions = this.GateTransactions.concat(result.GateTransaction);
          } else {
            this.paginator.firstPage();
            this.GateTransactions = result.GateTransaction;
          }
        }
        this.dataSource = new MatTableDataSource<GateTransaction>(this.GateTransactions);
        this.dataSource.paginator = this.paginator;
        this.message = null;
      });
    } else {
      this.admin.getGateTransactions(Count, Filters, StartDate).then(result => {
        if (More && result.GateTransaction.length <= 0) {
          this.app.say('accent', 'No more entries');
        } else {
          if (More) {
            this.GateTransactions = this.GateTransactions.concat(result.GateTransaction);
          } else {
            this.paginator.firstPage();
            this.GateTransactions = result.GateTransaction;
          }
        }
        this.dataSource = new MatTableDataSource<GateTransaction>(this.GateTransactions);
        this.dataSource.paginator = this.paginator;
        this.message = null;
      });
    }
  }

  expandTransaction(transaction: GateTransaction | null) {
    if (transaction) {
      if (this.Completed) {
        this.admin.getGateCompletedTransaction(transaction.UId).then(result => {
          Object.assign(transaction, result);
          this.expandedTransaction = transaction;
        });
      } else {
        this.admin.getGateTransaction(transaction.UId).then(result => {
          Object.assign(transaction, result);
          this.expandedTransaction = transaction;
        });
      }
    } else {
      this.expandedTransaction = null;
    }
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: AuthMethod, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any> Object).values(data);

        filterArray.forEach(filter => {
          const customFilter = [];
          columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
          matchFilter.push(customFilter.some(Boolean)); // OR
        });

        return matchFilter.every(Boolean); // AND
      };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }

  exportData(): void {
    const registry = [];
    this.dataSource.filteredData.forEach(item => {
      const transaction = {...item};
      delete transaction.InitData;
      delete transaction.AdditionalData;
      delete transaction.UixData;
      delete transaction.ResultData;
      delete transaction.GateError;
      registry.push(transaction);
    });
    this.app.exportAsExcelFile(registry, 'Gate Transactions');
  }
}
