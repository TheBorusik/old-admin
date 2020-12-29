import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AdminAreaService, UserSetting} from '../../../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../../../_services/app/app.service';
import {Rate, RateFactoryService} from '../../../../../../../_services/rate-factory/rate-factory.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';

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
  editSetting: boolean;
  AdditionalData: CodemirrorComponent;

  @ViewChild('rateSort', {static: false}) set sortRates(rateSort: MatSort) {
    this.rateSort = rateSort;
  }

  @ViewChild('AdditionalData', {static: false}) set codeMirror(AdditionalData: CodemirrorComponent) {
    this.AdditionalData = AdditionalData;
    if (this.admin.UserDetail && this.AdditionalData) {
      this.AdditionalData.codeMirror.setValue(this.admin.SettingDetail.AdditionalData);
    }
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
        });
        this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA = resolve;
        this.rateDataSource = new MatTableDataSource<Rate>(this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA);
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
      this.Setting = this.formBuilder.group({
        Name: [this.admin.SettingDetail.Name, Validators.required],
        AuthId: [this.admin.SettingDetail.AuthId, Validators.required],
        TerminalId: [this.admin.SettingDetail.TerminalId, Validators.required],
        Mps: [this.admin.SettingDetail.Mps, Validators.required],
        Channel: [this.admin.SettingDetail.Channel, Validators.required],
        OperType: [this.admin.SettingDetail.OperType, Validators.required],
        Currency: [this.admin.SettingDetail.Currency, Validators.required],
        Account: [this.admin.SettingDetail.Account, Validators.required],
        OnlineEcomEnabled: [this.admin.SettingDetail.OnlineEcomEnabled, Validators.required],
        OnlineP2PEnabled: [this.admin.SettingDetail.OnlineP2PEnabled, Validators.required],
        OnlineDirectEnabled: [this.admin.SettingDetail.OnlineDirectEnabled, Validators.required],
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

  validation() {

  }

  edit() {
    this.Setting.enable();
    this.Setting.get('AuthId').disable();
    this.editSetting = true;
  }

  save() {
    const updateSetting = {
      SettingId: this.admin.SettingDetail.SettingId,
      AuthId: this.admin.SettingDetail.AuthId,
      Name: this.Setting.get('Name').value,
      TerminalId: this.Setting.get('TerminalId').value,
      Mps: this.Setting.get('Mps').value,
      Channel: this.Setting.get('Channel').value,
      OperType: this.Setting.get('OperType').value,
      Currency: this.Setting.get('Currency').value,
      Account: this.Setting.get('Account').value,
      OnlineEcomEnabled: this.Setting.get('OnlineEcomEnabled').value,
      OnlineP2PEnabled: this.Setting.get('OnlineP2PEnabled').value,
      OnlineDirectEnabled: this.Setting.get('OnlineDirectEnabled').value,
      AdditionalData: JSON.parse(this.AdditionalData.codeMirror.getValue()),
    } as UserSetting;
    this.admin.updateSetting(updateSetting).then(resolve => {
      resolve.Created = new Date(resolve.Created).toLocaleString();
      resolve.Updated = new Date(resolve.Updated).toLocaleString();
      resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
      this.admin.UserSettings.forEach(item => {
        if (item.SettingId === resolve.SettingId) {
          Object.assign(item, resolve);
          Object.assign(this.admin.SettingDetail, resolve);
          this.Setting.disable();
          this.editSetting = false;
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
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
