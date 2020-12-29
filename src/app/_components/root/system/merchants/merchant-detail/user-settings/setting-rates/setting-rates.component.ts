import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {AdminAreaService} from '../../../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../../../_services/app/app.service';
import {RateFactoryService} from '../../../../../../../_services/rate-factory/rate-factory.service';

@Component({
  selector: 'app-setting-rates',
  templateUrl: './setting-rates.component.html',
  styleUrls: ['./setting-rates.component.scss']
})
export class SettingRatesComponent implements OnInit {

  constructor(private formBuilder: FormBuilder, public admin: AdminAreaService, public app: AppService, private rateFactory: RateFactoryService) {
  }

  ngOnInit(): void {
  }

  goBack() {
    this.app.navigate('home/system/merchants/' + this.admin.MerchantDetail.MercId + '/user_setting/' + this.admin.UserDetail.AuthId);
    this.admin.SettingDetail = null;
  }
}
