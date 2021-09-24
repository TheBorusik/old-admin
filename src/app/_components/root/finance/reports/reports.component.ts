import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AdminAreaService, Report} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements AfterViewInit {
  Reports: Report[] = [];
  displayedColumns: string[] = ['Id', 'MercId', 'Name', 'ReportType', 'DateTime', 'AuthId', 'Period', 'Websites', 'Action'];
  dataSource = new MatTableDataSource<Report>(this.Reports);

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  message: string;

  // Merchants = [];
  // Websites = [];
  // PaymentSystems = [];
  // Currencies = [];
  // Providers = [];
  // Terminals = [];
  // TransactionTypes = [];
  // Countries = [];
  //
  // NewReport: FormGroup;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'reports';
    this.app.getStorage('ReportsPageSize')
      .then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
  }

  @ViewChild(MatSort, {static: true}) sort: MatSort;

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ReportsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('/home/finance/reports');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReports();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getReports() {
    this.adminArea.getRegistryList()
      .then(result => {
        result.forEach(item => {
          item.State = item.Status === 'Completed' ? 'Download' : item.Status;
          item.DateTime = new Date(item.DateTime).toLocaleString('RU');
          if (item.Settings) {
            item.Settings.PeriodStart = new Date(item.Settings.PeriodStart).toLocaleString('RU');
            item.Settings.PeriodEnd = new Date(item.Settings.PeriodEnd).toLocaleString('RU');
            item.Settings.Websites = item.Settings.Websites ? item.Settings.Websites : [];
            item.Settings.Currencies = item.Settings.Currencies ? item.Settings.Currencies : [];
            item.Settings.PaymentsSystems = item.Settings.PaymentsSystems ? item.Settings.PaymentsSystems : [];
            item.Settings.Providers = item.Settings.Providers ? item.Settings.Providers : [];
            item.Settings.Terminals = item.Settings.Terminals ? item.Settings.Terminals : [];
            item.Settings.TransactionTypes = item.Settings.TransactionTypes ? item.Settings.TransactionTypes : [];
          } else {
            item.Settings = {
              MercId: null,
              PeriodStart: null,
              PeriodEnd: null,
              Websites: [],
              Currencies: [],
              PaymentsSystems: [],
              Providers: [],
              Terminals: [],
              TransactionTypes: [],
            };
          }
        });
        this.Reports = result;
        this.dataSource = new MatTableDataSource<Report>(this.Reports);
        setTimeout(() => {
          this.sort.direction = 'desc';
          this.sort.active = 'DateTime';
          this.dataSource.sort = this.sort;
        });
      })
      .catch();
  }

  addReport() {
  }

  downloadReport(Report: Report) {
    this.adminArea.getRegistryFiles(Report.Id).then(result => {
      const link = document.createElement('a');
      link.href = result.FileLink;
      link.target = '_blank';
      link.click();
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
