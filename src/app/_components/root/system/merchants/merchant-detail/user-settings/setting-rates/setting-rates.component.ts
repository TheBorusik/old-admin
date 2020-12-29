import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {AdminAreaService} from '../../../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../../../_services/app/app.service';
import {Rate, RateFactoryService} from '../../../../../../../_services/rate-factory/rate-factory.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-setting-rates',
  templateUrl: './setting-rates.component.html',
  styleUrls: ['./setting-rates.component.scss']
})
export class SettingRatesComponent implements OnInit, AfterViewInit, OnDestroy {
  Setting: FormGroup;
  rateDisplayedColumns: string[] = ['RateId', 'FeeName', 'Processor', 'DateBegin', 'Context'];
  rateDataSource = new MatTableDataSource<Rate>(this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA);
  rateSort: MatSort;

  @ViewChild('rateSort', {static: false}) set sortRates(rateSort: MatSort) {
    this.rateSort = rateSort;
  }

  constructor(private formBuilder: FormBuilder, public admin: AdminAreaService, public app: AppService, public rateFactory: RateFactoryService) {
  }

  ngOnInit(): void {
    if (this.admin.SettingDetail) {
      this.rateFactory.getSettingCommission(this.admin.SettingDetail.SettingId).then(resolve => {
        resolve.forEach(item => {
          item.DateBegin = new Date(item.DateBegin).toLocaleString();
          item.DateEnd = new Date(item.DateEnd).toLocaleString();
          item.Context = JSON.stringify(item.Context, null, 2);
        })
        this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA = resolve;
        this.rateDataSource = new MatTableDataSource<Rate>(this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA);
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
      this.Setting = this.formBuilder.group({
        // Name: [this.admin.UserDetail.Name, Validators.required],
        // AuthId: [this.admin.UserDetail.AuthId, Validators.required],
        // MercId: [this.admin.UserDetail.MercId, Validators.required],
        // EcomAllowed: [this.admin.UserDetail.EcomAllowed],
        // HybridAllowed: [this.admin.UserDetail.HybridAllowed]
      });
      this.Setting.disable();
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.rateSort) {
        this.rateSort.direction = 'asc';
        this.rateSort.active = 'RateId';
        this.rateDataSource.sort = this.rateSort;
      }
    }, 100);
  }

  goBack() {
    this.app.navigate('home/system/merchants/' + this.admin.MerchantDetail.MercId + '/user_setting/' + this.admin.UserDetail.AuthId);
    this.admin.SettingDetail = null;
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'rate': {
        this.rateDataSource.filter = filterValue.trim().toLowerCase();
        if (this.rateDataSource.paginator) {
          this.rateDataSource.paginator.firstPage();
        }
        break;
      }
    }
  }

  addRate() {

  }

  ngOnDestroy() {
    this.admin.SettingDetail = null;
  }
}
