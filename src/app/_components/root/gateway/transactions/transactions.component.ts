import {AfterViewInit, Component} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, AuthMethod, Merchant, Terminal, Transaction} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {Currency, GateType} from '../../../../_services/references/references.service';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class TransactionsComponent implements AfterViewInit {
  Merchants: Merchant[];
  Currencies: Currency[];
  Gates: GateType[];
  Terminals: Terminal[];
  Directions: string[];
  Places: string[];
  OperTypes: string[];
  States: string[];

  transactionColumns = ['TransactionId', 'CreationDate', 'Website', 'OrderId', 'PaymentMethod', 'OperType', 'CardNumber', 'Amount', 'Currency', 'Status', 'Action'];
  TransactionSource = new MatTableDataSource<Transaction>();
  expandedTransaction: Transaction | null;

  TransactionsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });

  TransactionsFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required],
    Direction: ['IN', Validators.required],
    Count: ['10', Validators.required],
    DataBase: ['BackPay', Validators.required],
    MaskCard: [null],
    GateTransactionId: [null],
    TransactionId: [null],
    Amount: [null],
    Currency: [null],
    OperationType: [null],
    State: [null],
    Website: ['All']
  });

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'transactions';
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/transactions');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getTransactionRelatedData().then(result => {
          this.Merchants = result.Merchants.sort((a, b) => {
            if (a.Id > b.Id) {
              return -1;
            }
            if (a.Id < b.Id) {
              return 1;
            }
          });
          this.Gates = result.Gates;
          this.Terminals = result.Terminals;
          this.Currencies = result.Currencies;
          this.Directions = result.Directions;
          this.Places = result.Places;
          this.OperTypes = result.OperTypes;
          this.States = result.States;
        });
        clearInterval(interval);
      }
    }, 100);
  }

  getTransactions() {
    const MercId = this.TransactionsFilter.get('MercId').value;
    const DataBase = this.TransactionsFilter.get('DataBase').value;
    const Direction = this.TransactionsFilter.get('Direction').value;
    const Count = Number(this.TransactionsFilter.get('Count').value);
    const timeZone = -this.TransactionsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.TransactionsDate.get('start').value.getFullYear(), this.TransactionsDate.get('start').value.getMonth(), this.TransactionsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.TransactionsDate.get('end').value.getFullYear(), this.TransactionsDate.get('end').value.getMonth(), this.TransactionsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Filter = {};
    this.TransactionsFilter.get('MaskCard').value ? Filter['MaskCard'] = this.TransactionsFilter.get('MaskCard').value : null;
    this.TransactionsFilter.get('GateTransactionId').value ? Filter['GateTransactionId'] = this.TransactionsFilter.get('GateTransactionId').value : null;
    this.TransactionsFilter.get('TransactionId').value ? Filter['TransactionId'] = this.TransactionsFilter.get('TransactionId').value : null;
    this.TransactionsFilter.get('Amount').value ? Filter['Amount'] = this.TransactionsFilter.get('Amount').value : null;
    this.TransactionsFilter.get('Currency').value ? Filter['Currency'] = this.TransactionsFilter.get('Currency').value : null;
    this.TransactionsFilter.get('OperationType').value ? Filter['OperType'] = this.TransactionsFilter.get('OperationType').value : null;
    this.TransactionsFilter.get('State').value ? Filter['State'] = this.TransactionsFilter.get('State').value : null;

    this.admin.getTransactionList(MercId, DateFrom, DateTo, DataBase, Direction, Count, Filter).then(result => {
      this.updateTransaction(result);
      this.TransactionSource = new MatTableDataSource<Transaction>(result);
      this.app.say('accent', 'Received ' + result.length + ' Transactions');
    });
  }

  updateTransaction(transactions: Transaction[]) {
    transactions.forEach(item => {
      item.CreationDate = item.CreationDate ? new Date(item.CreationDate).toLocaleString('RU') : '------';
      if (item.Amount) {
        item.Amount.Value = item.Amount.Value ? (item.Amount.Value / Math.pow(10, item.Amount.MinorUnits)) : null;
      }
    });
  }

  expandTransaction(transactions: Transaction | null) {
    this.expandedTransaction = transactions;
    if (this.expandedTransaction) {
      this.expandedTransaction.Details = null;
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
        });
        transactions.Details = result.Details;
      }).catch(() => {
        transactions.Details = [];
      });
    }
  }

  createTransactionsCorrection(transactions: Transaction) {
    const dialog = this.app.dialogue('Templates', 'published_with_changes',
      'Correct Transactions Status', null, null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Correct'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Description: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const description = dialog.componentInstance.FormGroup.value.Description;
        this.admin.createTransactionsCorrection(transactions.TransactionId, description).then(() => {
          this.getTransactions();
          this.app.say('accent', 'Correct Transactions Success');
        });
      }
    });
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

  exportRegistry() {
    const registry = [];
    this.TransactionSource.filteredData.forEach(item => {
      const transaction = {
        ...item, ...{
          Amount: item.Amount? item.Amount.Value * Math.pow(10, item.Amount.MinorUnits) : null,
          AmountCurrency: item.Amount?.Currency,
          AmountMinorUnits: item.Amount?.MinorUnits,
          TotalFee: item.TotalFee ? item.TotalFee.Value * Math.pow(10, item.TotalFee.MinorUnits) : null,
          TotalFeeCurrency: item.TotalFee?.Currency,
          TotalFeeMinorUnits: item.TotalFee?.MinorUnits,
          RollingReserve: item.RollingReserve ? item.RollingReserve.Value * Math.pow(10, item.RollingReserve.MinorUnits) : null,
          RollingReserveCurrency: item.RollingReserve?.Currency,
          RollingReserveMinorUnits: item.RollingReserve?.MinorUnits
        }
      }
      delete transaction.AdditionalInfo;
      delete transaction.Details;
      registry.push(transaction);
    });
    this.app.exportAsExcelFile(registry, 'Transactions_Merchant_' + this.TransactionsFilter.get('MercId').value);
  }
}
