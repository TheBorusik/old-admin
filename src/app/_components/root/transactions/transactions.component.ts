import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';
import {RootComponent} from '../root.component';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../_services/app/app.service';
import {PersonalAreaService} from '../../../_services/personalArea/personal-area.service';

export interface Order {
  Amount: number;
  Currency: string;
  DateTime: string;
  ExecDateTime: string;
  ExtId: string;
  Gate: string;
  MercId: number;
  Method: string;
  OrderId: number;
  State: string;
  StateDescription: string;
}

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit, AfterViewInit {
  CompleteOrders: Order[] = [];
  CurrentActiveOrders: Order[] = [];
  ELEMENT_DATA: Order[] = [];
  displayedColumns: string[] = ['Select', 'OrderId', 'ExtId', 'Type', 'DateTime', 'Method',
    'State', 'Amount', 'CardNumber'];
  dataSource = new MatTableDataSource<Order>(this.ELEMENT_DATA);
  selection = new SelectionModel<Order>(true, []);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  ExportMenuTrigger: boolean;

  constructor(private root: RootComponent, public app: AppService, public personalArea: PersonalAreaService) {
    root.MenuActiveItem = 'transactions';
  }

  ngOnInit(): void {
    this.getData();
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  getData() {
    // const dateForm = this.app.getFirstDayOfMonth(new Date()).toJSON();
    // undefined, dateForm
    this.personalArea.getDebitCurrentActivities().then(result => {
      console.log(result);
      this.CurrentActiveOrders = result['Orders'];
      // this.ELEMENT_DATA = this.CurrentActiveOrders;
      // this.dataSource = new MatTableDataSource<Order>(this.ELEMENT_DATA);
      // this.dataSource.sort = this.sort;
      this.getCompleteOrders();
    });
  }

  getMore() {
    const lastCurrentActiveOrder = this.CurrentActiveOrders[this.CurrentActiveOrders.length - 1];
    const lastCompleteOrder = this.CompleteOrders[this.CompleteOrders.length - 1];
    this.personalArea.getDebitCurrentActivities(lastCurrentActiveOrder.OrderId).then(result => {
      console.log(result);
      this.CurrentActiveOrders = this.CurrentActiveOrders.concat(result['Orders']);
      // this.ELEMENT_DATA = this.CurrentActiveOrders;
      // this.dataSource = new MatTableDataSource<Order>(this.ELEMENT_DATA);
      // this.dataSource.sort = this.sort;
      this.getCompleteOrders(lastCompleteOrder.OrderId);
    });
  }

  getCompleteOrders(OrderId?: number) {
    this.personalArea.getDebitOrders(OrderId).then(result => {
      console.log(result);
      this.CompleteOrders = this.CompleteOrders.concat(result['Orders']);
      this.ELEMENT_DATA = this.CurrentActiveOrders.concat(this.CompleteOrders);
      this.dataSource = new MatTableDataSource<Order>(this.ELEMENT_DATA);
      this.sort.direction = 'desc';
      this.sort.active = 'OrderId';
      this.dataSource.sort = this.sort;
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  checkboxLabel(row?: Order): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.OrderId}`;
  }

  exportData(type: string) {
    if (this.selection.selected.length > 0) {
      switch (type) {
        case 'xls': {
          this.app.exportAsExcelFile(this.selection.selected, 'Transactions');
          break;
        }
        case 'csv' : {
          this.app.exportAsCsvFile(this.selection.selected, 'Transactions');
          break;
        }
      }
    } else {
      switch (type) {
        case 'xls': {
          this.app.exportAsExcelFile(this.dataSource.data, 'Transactions');
          break;
        }
        case 'csv' : {
          this.app.exportAsCsvFile(this.dataSource.data, 'Transactions');
          break;
        }
      }
    }
  }
}
