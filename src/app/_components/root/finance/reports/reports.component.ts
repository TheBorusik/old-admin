import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AdminAreaService, Report} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort, Sort} from '@angular/material/sort';
import {AppService, Directories} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {Validators} from '@angular/forms';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements AfterViewInit {
  Reports: Report[] = [];
  displayedColumns: string[] = ['Id', 'MerchantName', 'Name', 'ReportType', 'DateTime', 'OperatorName', 'Period', 'Websites', 'Action'];
  dataSource = new MatTableDataSource<Report>(this.Reports);

  paginator: MatPaginator;
  pageIndex = 0;
  pageSize: number;

  message: string;

  @ViewChild(MatSort, {static: true}) set Sort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
      this.app.dataSort(this.dataSource, Directories.Reports);
      const sortState: Sort = {active: 'Id', direction: 'desc'};
      sort.active = sortState.active;
      sort.direction = sortState.direction;
      sort.sortChange.emit(sortState);
    }
  }

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'finance';
    this.app.MenuActiveItem = 'reports';
    this.app.getStorage('ReportsPageSize')
      .then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ReportsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.pageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('/home/finance/reports');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReports(false, this.paginator.pageSize + 1);
        clearInterval(interval);
      }
    }, 100);
  }

  getReports(More: boolean, Count: number) {
    let StartId = undefined;
    if (More) {
      if (this.Reports.length > 0) {
        StartId = this.Reports[this.Reports.length - 1].Id;
      }
    } else {
      this.pageIndex = 0;
    }
    this.adminArea.getRegistryList(StartId, Count)
      .then(result => {
        result.Models.forEach(item => {
          item.State = item.Status === 'Completed' ? 'Download' : item.Status;
          item.DateTime = new Date(item.DateTime).toLocaleString('RU');
          if (item.Settings) {
            item.Settings.PeriodStart = new Date(item.Settings.PeriodStart).toLocaleDateString('RU');
            item.Settings.PeriodEnd = new Date(item.Settings.PeriodEnd).toLocaleDateString('RU');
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
        if (More && result.Models.length <= 0) {
          this.app.say('accent', 'No more entries');
          this.message = null;
        } else {
          if (More) {
            this.Reports = this.Reports.concat(result.Models);
          } else {
            this.Reports = result.Models;
            this.paginator.firstPage();
          }
          this.dataSource.data = this.Reports;
          this.message = null;
        }
      })
      .catch();
  }

  addReport() {
    // AdminArea.Registry.Generate.GetRelatedData
    this.adminArea.registryGetRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create Report', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        MercId: [null, Validators.required],
        ReportType: [null, Validators.required],
        TimeZoneId: [null, Validators.required],
        Date: this.app.formBuilder.group({
          start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
          end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
        })
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Merchant',
            control: 'MercId',
            options: result.Merchants,
            prop: 'Id',
            propName: 'Name'
          },
          {
            type: 'select',
            label: 'Report Type',
            control: 'ReportType',
            options: result.ReportTypes
          },
          {
            type: 'select',
            label: 'Time Zone',
            control: 'TimeZoneId',
            options: result.TimeZones.filter(item=>item.UtcOffset).map(item=>({...item, UtcOffset: item.UtcOffset < 0 ? '+' + item.UtcOffset : item.UtcOffset }))
              .sort((a, b) => {
                const aTimeZone = +a.UtcOffset.replace(':', '');
                const bTimeZone = +b.UtcOffset.replace(':', '');
                const aCountry = a.DisplayName;
                const bCountry = b.DisplayName;
                if(aTimeZone == bTimeZone)
                {
                  return ('' + aCountry).localeCompare(bCountry);
                }
                else
                {
                  return (aTimeZone < bTimeZone) ? -1 : 1;
                }
              }).map(item => ({timeZone: '(UTC ' + (item.UtcOffset) + ')' as string, country: item.DisplayName, id: item.Id}))
              ,
            prop: 'timeZone',
            propName: 'country',
            withoutDash: true,
            fullValue: true,
            searchable: true,
          },
          {
            type: 'period',
            label: 'Period',
            control: 'Date'
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const MercId = dialog.componentInstance.FormGroup.get('MercId').value;
          const ReportType = dialog.componentInstance.FormGroup.get('ReportType').value;
          const TimeZoneId = dialog.componentInstance.FormGroup.get('TimeZoneId').value.id;
          const start = dialog.componentInstance.FormGroup.get('Date').value.start;
          const end = dialog.componentInstance.FormGroup.get('Date').value.end;
          const timeZone = -start.getTimezoneOffset() / 60;
          const PeriodStart = new Date(start.getFullYear(), start.getMonth(), start.getDate(), timeZone).toJSON();
          const PeriodEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate(), timeZone).toJSON();
          const FileName = `Report on the merchant ${MercId} (${new Date(PeriodStart).toLocaleDateString('RU')} - ${new Date(PeriodEnd).toLocaleDateString('RU')})`;
          this.adminArea.generateRegistry(MercId, ReportType, TimeZoneId, FileName, PeriodStart, PeriodEnd).then(() => {
            this.getReports(false, this.paginator.pageSize + 1);
            this.message = null;
          }).catch(error => {
            this.message = error;
          });
        }
      });
    }).catch();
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
