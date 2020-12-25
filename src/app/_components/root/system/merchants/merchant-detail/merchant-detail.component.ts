import {Component, OnDestroy, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../_services/app/app.service';

@Component({
  selector: 'app-merchant-detail',
  templateUrl: './merchant-detail.component.html',
  styleUrls: ['./merchant-detail.component.scss']
})
export class MerchantDetailComponent implements OnInit, OnDestroy {

  constructor(public admin: AdminAreaService, public app: AppService) { }

  ngOnInit(): void {
  }

  goBack() {
    this.app.navigate('home/system/merchants');
    this.admin.MerchantDetail = null;
  }

  ngOnDestroy() {
    this.admin.MerchantDetail = null;
  }
}
