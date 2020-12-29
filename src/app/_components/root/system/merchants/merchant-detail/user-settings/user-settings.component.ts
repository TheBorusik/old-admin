import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, User, UserSetting} from '../../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';

@Component({
  selector: 'app-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss']
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  userSettings;
  User: FormGroup;
  editUser: boolean;
  userSettingDisplayedColumns: string[] = ['SettingId', 'Name', 'TerminalId', 'Mps', 'Channel', 'OperType', 'Currency', 'Account',
    'Created', 'Updated', 'AdditionalData', 'Action'];
  userSettingSource = new MatTableDataSource<UserSetting>(this.admin.UserSettings);
  AdditionalData: CodemirrorComponent;
  @ViewChild('userSetting', {static: false}) userSetting: MatSort;
  @ViewChild('AdditionalData', {static: false}) set codeMirror(AdditionalData: CodemirrorComponent) {
    this.AdditionalData = AdditionalData;
    this.AdditionalData.codeMirror.setValue(this.admin.UserDetail.AdditionalData);
  }

  constructor(private formBuilder: FormBuilder, public admin: AdminAreaService, public app: AppService) {
  }

  ngOnInit(): void {
    if (this.admin.UserDetail) {
      this.admin.getUserSettings(this.admin.UserDetail.AuthId).then(resolve => {
        this.admin.UserSettings = resolve;
        this.userSettingSource = new MatTableDataSource<UserSetting>(this.admin.UserSettings);
        this.userSetting.direction = 'asc';
        this.userSetting.active = 'SettingId';
        this.userSettingSource.sort = this.userSetting;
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
    // this.admin.MerchantDetail = null;
    this.admin.MerchantUsers = null;
  }
}
