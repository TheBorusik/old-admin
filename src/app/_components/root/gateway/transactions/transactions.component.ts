import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, AuthMethod, Merchant, Transaction} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {Currency, ReferencesService} from '../../../../_services/references/references.service';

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
export class TransactionsComponent implements OnInit {
  Merchants: Merchant[];
  Currencies: Currency[];

  transactionColumns = ['DateTime', 'ExtId', 'Website', 'TransactionMethod', 'State', 'PaymentSystem',
    'CardNumber', 'Amount', 'Currency', 'Action'];
  TransactionSource = new MatTableDataSource<Transaction>();
  expandedTransaction: Transaction | null;

  TransactionsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });

  TransactionsFilter: FormGroup = this.formBuilder.group({
    MercId: ['', Validators.required],
    Type: ['Acquiring', Validators.required],
    Count: ['100', Validators.required],
    DataBase: ['BackPay', Validators.required],
    MaskCard: [null],
    TransactionId: [null],
    OrderId: [null],
    Amount: [null],
    Currency: [null],
    OperationType: [null],
    State: [null],
    Website: ['All']
  });

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'transactions';
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/transactions');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.admin.getMerchants().then(result => {
          this.Merchants = result;
        });
        this.references.getCurrencies().then(result => {
          this.Currencies = result;
        });
        clearInterval(interval);
      }
    }, 100);
  }

  getTransactions() {
    const MercId = this.TransactionsFilter.get('MercId').value;
    const DataBase = this.TransactionsFilter.get('DataBase').value;
    const Type = this.TransactionsFilter.get('Type').value;
    const Count = Number(this.TransactionsFilter.get('Count').value);
    const timeZone = -this.TransactionsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.TransactionsDate.get('start').value.getFullYear(), this.TransactionsDate.get('start').value.getMonth(), this.TransactionsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.TransactionsDate.get('end').value.getFullYear(), this.TransactionsDate.get('end').value.getMonth(), this.TransactionsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Filter = {};
    this.TransactionsFilter.get('MaskCard').value ? Filter['MaskCard'] = this.TransactionsFilter.get('MaskCard').value : null;
    this.TransactionsFilter.get('TransactionId').value ? Filter['TransactionId'] = this.TransactionsFilter.get('TransactionId').value : null;
    this.TransactionsFilter.get('OrderId').value ? Filter['OrderId'] = this.TransactionsFilter.get('OrderId').value : null;
    this.TransactionsFilter.get('Amount').value ? Filter['Amount'] = this.TransactionsFilter.get('Amount').value : null;
    this.TransactionsFilter.get('Currency').value ? Filter['Currency'] = this.TransactionsFilter.get('Currency').value : null;
    this.TransactionsFilter.get('OperationType').value ? Filter['OperationType'] = this.TransactionsFilter.get('OperationType').value : null;
    this.TransactionsFilter.get('State').value ? Filter['State'] = this.TransactionsFilter.get('State').value : null;

    if (DataBase === 'FrontPay') {
      this.admin.getOrdersActivities(MercId, DateFrom, DateTo, Type, Count, Filter).then(result => {
        this.updateTransaction(result);
        this.TransactionSource = new MatTableDataSource<Transaction>(result);
        this.app.say('accent', 'Received ' + result.length + ' Transactions');
      });
    } else {
      this.admin.getOrderList(MercId, DateFrom, DateTo, Type, Count, Filter).then(result => {
        this.updateTransaction(result);
        this.TransactionSource = new MatTableDataSource<Transaction>(result);
        this.app.say('accent', 'Received ' + result.length + ' Transactions');
      });
    }
  }

  updateTransaction(transactions: Transaction[]) {
    transactions.forEach(item => {
      item['TableDateTime'] = item.DateTime ? new Date(item.DateTime) : '';
      item['TableUpdateDateTime'] = item.UpdateDateTime ? new Date(item.UpdateDateTime) : '';
      item['TableExecDateTime'] = item.ExecDateTime ? new Date(item.ExecDateTime) : '';
      item.DateTime = new Date(item.DateTime).toLocaleString('RU');
      item.UpdateDateTime = new Date(item.UpdateDateTime).toLocaleString('RU');
      item.ExecDateTime = new Date(item.ExecDateTime).toLocaleString('RU');
      item.AdditionalInfo = JSON.stringify(item.AdditionalInfo, null, 2);
      if (item.Eci === '00' || item.Eci === '07') {
        item.Eci = 'No';
      } else if (item.Eci === '01' || item.Eci === '06') {
        item.Eci = 'Fail';
      } else if (item.Eci === '02' || item.Eci === '05') {
        item.Eci = 'Yes';
      } else {
        item.Eci = null;
      }
      if (item.Amount) {
        item.Amount.Value = item.Amount.Value ? (item.Amount.Value / Math.pow(10, item.Amount.MinorUnits)).toFixed(2) : null;
      }
      if (item.TotalFee) {
        item.TotalFee.Value = item.TotalFee.Value ? (item.TotalFee.Value / Math.pow(10, item.TotalFee.MinorUnits)).toFixed(2) : null;
        item.FixFee = item.TotalFee.Fix;
        item.PercentFee = item.TotalFee.Rate;
      }
      if (item.RollingReserve) {
        item.RollingReserve.Value = item.RollingReserve.Value ? (item.RollingReserve.Value / Math.pow(10, item.RollingReserve.MinorUnits)).toFixed(2) : null;
      }
    });
  }

  expandTransaction(transactions: Transaction | null) {
    this.expandedTransaction = transactions;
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
        this.admin.createTransactionsCorrection(transactions.ToolzoId, description).then(() => {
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
          Amount: item.Amount.Value * Math.pow(10, item.Amount.MinorUnits),
          AmountCurrency: item.Amount.Currency,
          AmountMinorUnits: item.Amount.MinorUnits,
          TotalFee: item.TotalFee.Value * Math.pow(10, item.TotalFee.MinorUnits),
          TotalFeeCurrency: item.TotalFee.Currency,
          TotalFeeMinorUnits: item.TotalFee.MinorUnits,
          RollingReserve: item.RollingReserve.Value * Math.pow(10, item.RollingReserve.MinorUnits),
          RollingReserveCurrency: item.RollingReserve.Currency,
          RollingReserveMinorUnits: item.RollingReserve.MinorUnits,
          DateTime: item['TableDateTime'],
          ExecDateTime: item['TableUpdateDateTime'],
          UpdateDateTime: item['TableExecDateTime']
        }
      };
      delete transaction.AdditionalInfo;
      delete transaction['TableDateTime'];
      delete transaction['TableUpdateDateTime'];
      delete transaction['TableExecDateTime'];
      registry.push(transaction);
    });
    this.app.exportAsExcelFile(registry, 'Transactions_Merchant_' + this.TransactionsFilter.get('MercId').value);
  }
}
