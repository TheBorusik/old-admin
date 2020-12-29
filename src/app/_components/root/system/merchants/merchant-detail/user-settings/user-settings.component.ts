import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, User, UserSetting} from '../../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';
import {RateFactoryService} from '../../../../../../_services/rate-factory/rate-factory.service';

@Component({
  selector: 'app-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss']
})
export class UserSettingsComponent implements OnInit, AfterViewInit, OnDestroy {
  userSettings;
  User: FormGroup;
  settingSort: MatSort;
  editUser: boolean;
  userSettingDisplayedColumns: string[] = ['SettingId', 'Name', 'TerminalId', 'Mps', 'Channel', 'OperType', 'Currency', 'Account', 'OnlineAllowed',
    'Created', 'Updated', 'AdditionalData', 'Action'];
  userSettingSource = new MatTableDataSource<UserSetting>(this.admin.UserSettings);
  AdditionalData: CodemirrorComponent;

  @ViewChild('settingSort', {static: false}) set sortSettings(settingSort: MatSort) {
    this.settingSort = settingSort;
  }

  @ViewChild('AdditionalData', {static: false}) set codeMirror(AdditionalData: CodemirrorComponent) {
    this.AdditionalData = AdditionalData;
    if (this.admin.UserDetail) {
      this.AdditionalData.codeMirror.setValue(this.admin.UserDetail.AdditionalData);
    }
  }

  constructor(private formBuilder: FormBuilder, public admin: AdminAreaService, public app: AppService, private rateFactory: RateFactoryService) {
  }

  ngOnInit(): void {
    if (this.admin.UserDetail) {
      this.admin.getUserSettings(this.admin.UserDetail.AuthId).then(resolve => {
        resolve.forEach(setting => {
          setting.Created = new Date(setting.Created).toLocaleString();
          setting.Updated = new Date(setting.Updated).toLocaleString();
          setting.AdditionalData = JSON.stringify(setting.AdditionalData, null, 2);
        });
        this.admin.UserSettings = resolve;
        this.userSettingSource = new MatTableDataSource<UserSetting>(this.admin.UserSettings);
        // this.settingSort.direction = 'asc';
        // this.settingSort.active = 'SettingId';
        // this.userSettingSource.sort = this.settingSort;
      });
      this.User = this.formBuilder.group({
        Name: [this.admin.UserDetail.Name, Validators.required],
        AuthId: [this.admin.UserDetail.AuthId, Validators.required],
        MercId: [this.admin.UserDetail.MercId, Validators.required],
        EcomAllowed: [this.admin.UserDetail.EcomAllowed],
        HybridAllowed: [this.admin.UserDetail.HybridAllowed]
      });
      this.User.disable();

    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.settingSort) {
        this.settingSort.direction = 'asc';
        this.settingSort.active = 'SettingId';
        this.userSettingSource.sort = this.settingSort;
      }
    }, 100);
  }

  goBack() {
    this.app.navigate('home/system/merchants/' + this.admin.MerchantDetail.MercId);
    this.admin.UserDetail = null;
  }

  validation() {

  }

  edit() {
    this.User.get('Name').enable();
    this.User.get('EcomAllowed').enable();
    this.User.get('HybridAllowed').enable();
    this.editUser = true;
  }

  save() {
    const updateUser = {
      AuthId: this.admin.UserDetail.AuthId,
      MercId: this.admin.UserDetail.MercId,
      Name: this.User.get('Name').value,
      AdditionalData: JSON.parse(this.AdditionalData.codeMirror.getValue()),
      HybridAllowed: this.User.get('HybridAllowed').value,
      EcomAllowed: this.User.get('EcomAllowed').value
    } as User;
    this.admin.updateUser(updateUser).then(resolve => {
      resolve.Created = new Date(resolve.Created).toLocaleString();
      resolve.Updated = new Date(resolve.Updated).toLocaleString();
      resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
      this.admin.MerchantUsers.forEach(item => {
        if (item.AuthId === resolve.AuthId) {
          Object.assign(item, resolve);
          Object.assign(this.admin.UserDetail, resolve);
          this.User.disable();
          this.editUser = false;
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addSetting() {
    const dialog = this.app.dialogue('Settings', 'add_circle',
      'Create Setting', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Settings.get('AuthId').setValue(this.admin.UserDetail.AuthId);
      dialog.componentInstance.Settings.get('AuthId').disable();
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewSetting = {
          Name: dialog.componentInstance.Settings.get('Name').value,
          AuthId: dialog.componentInstance.Settings.get('AuthId').value,
          TerminalId: dialog.componentInstance.Settings.get('TerminalId').value,
          Mps: dialog.componentInstance.Settings.get('Mps').value,
          Channel: dialog.componentInstance.Settings.get('Channel').value,
          OperType: dialog.componentInstance.Settings.get('OperType').value,
          Currency: dialog.componentInstance.Settings.get('Currency').value,
          Account: dialog.componentInstance.Settings.get('Account').value,
          OnlineEcomEnabled: dialog.componentInstance.Settings.get('OnlineEcomEnabled').value,
          OnlineP2PEnabled: dialog.componentInstance.Settings.get('OnlineP2PEnabled').value,
          OnlineDirectEnabled: dialog.componentInstance.Settings.get('OnlineDirectEnabled').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue())
        } as UserSetting;
        this.admin.createSetting(NewSetting).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.UserSettings.push(resolve);
          this.userSettingSource = new MatTableDataSource<UserSetting>(this.admin.UserSettings);
          // this.userSetting.direction = 'asc';
          // this.userSetting.active = 'AuthId';
          // this.userSettingSource.sort = this.userSetting;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateSetting(Setting: UserSetting) {
    const dialog = this.app.dialogue('Settings', 'border_color',
      'Edit Settings', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      // dialog.componentInstance.Settings.get('SettingId').setValue(Setting.SettingId);
      // dialog.componentInstance.Settings.get('SettingId').disable();
      dialog.componentInstance.Settings.get('Name').setValue(Setting.Name);
      dialog.componentInstance.Settings.get('AuthId').setValue(Setting.AuthId);
      dialog.componentInstance.Settings.get('AuthId').disable();
      dialog.componentInstance.Settings.get('TerminalId').setValue(Setting.TerminalId);
      dialog.componentInstance.Settings.get('Mps').setValue(Setting.Mps);
      dialog.componentInstance.Settings.get('Channel').setValue(Setting.Channel);
      dialog.componentInstance.Settings.get('OperType').setValue(Setting.OperType);
      dialog.componentInstance.Settings.get('Currency').setValue(Setting.Currency);
      dialog.componentInstance.Settings.get('Account').setValue(Setting.Account);
      dialog.componentInstance.Settings.get('OnlineEcomEnabled').setValue(Setting.OnlineEcomEnabled);
      dialog.componentInstance.Settings.get('OnlineP2PEnabled').setValue(Setting.OnlineP2PEnabled);
      dialog.componentInstance.Settings.get('OnlineDirectEnabled').setValue(Setting.OnlineDirectEnabled);
      dialog.componentInstance.AdditionalData.codeMirror.setValue(Setting.AdditionalData.toString());
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateSetting = {
          SettingId: Setting.SettingId,
          AuthId: Setting.AuthId,
          Name: dialog.componentInstance.Settings.get('Name').value,
          TerminalId: dialog.componentInstance.Settings.get('TerminalId').value,
          Mps: dialog.componentInstance.Settings.get('Mps').value,
          Channel: dialog.componentInstance.Settings.get('Channel').value,
          OperType: dialog.componentInstance.Settings.get('OperType').value,
          Currency: dialog.componentInstance.Settings.get('Currency').value,
          Account: dialog.componentInstance.Settings.get('Account').value,
          OnlineEcomEnabled: dialog.componentInstance.Settings.get('OnlineEcomEnabled').value,
          OnlineP2PEnabled: dialog.componentInstance.Settings.get('OnlineP2PEnabled').value,
          OnlineDirectEnabled: dialog.componentInstance.Settings.get('OnlineDirectEnabled').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
        } as UserSetting;
        this.admin.updateSetting(updateSetting).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.UserSettings.forEach(item => {
            if (resolve.SettingId === item.SettingId) {
              Object.assign(item, resolve);
            }
          });
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  blockSetting(Setting: UserSetting) {
    const enabled = Setting.Enabled;
    this.admin.blockedSetting(Setting.SettingId).then(resolve => {
      Setting.Enabled = resolve.Enabled;
    }).catch(reject => {
      Setting.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  getCommission(Setting: UserSetting) {
    this.rateFactory.getSettingCommission(Setting.SettingId).then(resolve => {
      this.rateFactory.RATE_FACTORY_SETTING_RATE_DATA = resolve;
      this.admin.SettingDetail = Setting;
      this.app.navigate('home/system/merchants/' + this.admin.MerchantDetail.MercId + '/user_setting/' +
        this.admin.UserDetail.AuthId + '/rates/' + Setting.SettingId);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'setting': {
        this.userSettingSource.filter = filterValue.trim().toLowerCase();
        if (this.userSettingSource.paginator) {
          this.userSettingSource.paginator.firstPage();
        }
        break;
      }
    }

  }

  ngOnDestroy() {
    this.admin.SettingDetail = null;
  }
}
