import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-indicators',
  templateUrl: './indicators.component.html',
  styleUrls: ['./indicators.component.scss']
})
export class IndicatorsComponent implements OnInit {
  CurrentTab: number;

  message: string;

  typesSource = new MatTableDataSource<any>([]);
  countersSource = new MatTableDataSource<any>([]);

  IncludeDisabledCounters: boolean;

  typesPaginator: MatPaginator;
  countersPaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  constructor(public app: AppService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'indicators';

    this.app.getStorage('IndicatorsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledCounters').then(result => {
      this.IncludeDisabledCounters = result === 'true';
    });
  }

  @ViewChild('typesPaginator', {static: false}) set TypesPaginator(paginator: MatPaginator) {
    this.typesPaginator = paginator;
    if (this.typesPaginator) {
      this.pageSize = this.typesPaginator.pageSize;
      this.app.setStorage('IndicatorsPageSize', this.typesPaginator.pageSize);
      if (this.typesPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.typesPaginator.pageIndex;
      }
      this.typesSource.paginator = this.typesPaginator;
    }
  }

  @ViewChild('countersPaginator', {static: false}) set CountersPaginator(paginator: MatPaginator) {
    this.countersPaginator = paginator;
    if (this.countersPaginator) {
      this.pageSize = this.countersPaginator.pageSize;
      this.app.setStorage('IndicatorsPageSize', this.countersPaginator.pageSize);
      if (this.countersPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.countersPaginator.pageIndex;
      }
      this.countersSource.paginator = this.countersPaginator;
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/indicators');
    const interval = setInterval(() => {
      if (this.app.Authorized) {

        clearInterval(interval);
      }
    }, 100);
  }

  getTypes() {

  }

  addType() {

  }

  getCounters() {

  }

  addCounter() {

  }

  applyFilter(event: Event, source) {
    const filterValue = (event.target as HTMLInputElement).value;
    source.filter = filterValue.trim().toLowerCase();
    if (source.paginator) {
      source.paginator.firstPage();
    }
  }
}
