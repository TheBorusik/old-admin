import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, SMS} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatPaginator} from '@angular/material/paginator';
import {animate, state, style, transition, trigger} from '@angular/animations';

@Component({
  selector: 'app-short-message',
  templateUrl: './short-message.component.html',
  styleUrls: ['./short-message.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ShortMessageComponent implements OnInit {
  DELIVERY_SMS_DATA: SMS[] = [];
  displayedColumns: string[] = ['SmsCId', 'GateName', 'DateTime', 'Phone', 'Text', 'UpdateDateTime', 'Status'];
  dataSource = new MatTableDataSource<SMS>(this.DELIVERY_SMS_DATA);
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;
  SmsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });
  SmsFilter: FormGroup = this.formBuilder.group({
    Phone: ['']
  });
  message: string;
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'sms';
    this.app.getStorage('SmsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('SmsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('SmsPageSize', this.paginator.pageSize);
  }

  ngOnInit(): void {
    this.app.navigate('home/gateway/sms');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getSMS();
        clearInterval(interval);
      }
    }, 100);
  }

  getSMS() {
    this.message = 'Getting SMS...';
    const timeZone = -this.SmsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.SmsDate.get('start').value.getFullYear(), this.SmsDate.get('start').value.getMonth(), this.SmsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.SmsDate.get('end').value.getFullYear(), this.SmsDate.get('end').value.getMonth(), this.SmsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    const Phone = this.SmsFilter.get('Phone').value;
    this.admin.getSms(DateFrom, DateTo, Phone).then(result => {
      result.forEach(item => {
        item.DateTime = new Date(item.DateTime).toLocaleString('RU');
        item.UpdateDateTime = new Date(item.UpdateDateTime).toLocaleString('RU');
      });
      this.DELIVERY_SMS_DATA = result;
      this.DELIVERY_SMS_DATA.sort((a, b) => {
        if (a.DateTime > b.DateTime) {
          return -1;
        }
        if (a.DateTime < b.DateTime) {
          return 1;
        }
      });
      this.dataSource = new MatTableDataSource<SMS>(this.DELIVERY_SMS_DATA);
      this.app.getStorage('SmsPageSize').then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
      setTimeout(() => {
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
        }
      });
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = reject;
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
