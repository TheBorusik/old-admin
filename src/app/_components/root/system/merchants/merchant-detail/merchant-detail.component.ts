import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, User} from '../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AdapterInfoService} from '../../../../../_services/adapter-info/adapter-info.service';

@Component({
  selector: 'app-merchant-detail',
  templateUrl: './merchant-detail.component.html',
  styleUrls: ['./merchant-detail.component.scss']
})
export class MerchantDetailComponent implements OnInit, OnDestroy {
  userDisplayedColumns: string[] = ['AuthId', 'Name', 'EcomAllowed', 'HybridAllowed', 'AdditionalData', 'Action'];
  userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);

  @ViewChild(MatSort, {static: false}) userSort: MatSort;
  constructor(public admin: AdminAreaService, public app: AppService, public adapterInfo: AdapterInfoService) { }

  ngOnInit(): void {
    if (this.admin.MerchantDetail) {
      this.getUsersByMerchant(this.admin.MerchantDetail.MercId);
      // this.getOperatorsByMerchant(this.admin.MerchantDetail.MercId);
    }
  }

  goBack() {
    this.app.navigate('home/system/merchants');
    this.admin.MerchantDetail = null;
  }


  getUsersByMerchant(MercId: number) {
    this.adapterInfo.sendCommand('UsersManager', 'GetUsersForMerchant', {MercId}).then(resolve => {
      resolve.Result.Users.forEach(user => {
        user.AdditionalData = JSON.stringify(user.AdditionalData, null, 2);
      });
      this.admin.MerchantUsers = resolve.Result.Users;
      this.userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);
      this.userSort.direction = 'asc';
      this.userSort.active = 'AuthId';
      this.userDataSource.sort = this.userSort;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
    });
  }

  getOperatorsByMerchant(MercId: number) {
    this.adapterInfo.sendCommand('OperatorsManager', 'GetOperatorsForMerchant', {MercId}).then(resolve => {
      resolve.Result.Operators.forEach(operator => {
        operator.AdditionalData = JSON.stringify(operator.AdditionalData, null, 2);
      });
      this.admin.MerchantOperators = resolve.Result.Operators;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
    });
  }

  addUser() {
    const dialog = this.app.dialogue('User', 'add_circle',
      'Create User', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('MercId').setValue(this.admin.MerchantDetail.MercId);
      dialog.componentInstance.User.get('MercId').disable();
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewUser = {
          Name: dialog.componentInstance.User.get('Name').value,
          AuthId: dialog.componentInstance.User.get('AuthId').value,
          MercId: dialog.componentInstance.User.get('MercId').value,
          EcomAllowed: dialog.componentInstance.User.get('EcomAllowed').value,
          HybridAllowed: dialog.componentInstance.User.get('HybridAllowed').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue())
        } as User;
        this.admin.createUser(NewUser).then(resolve => {
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantUsers.push(resolve);
          this.userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);
          this.userSort.direction = 'asc';
          this.userSort.active = 'AuthId';
          this.userDataSource.sort = this.userSort;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
        });
      }
    });
  }

  updateUser(user: User) {
    const dialog = this.app.dialogue('User', 'border_color',
      'Edit User', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.User.get('Name').setValue(user.Name);
      dialog.componentInstance.User.get('AuthId').setValue(user.AuthId);
      dialog.componentInstance.User.get('AuthId').disable();
      dialog.componentInstance.User.get('MercId').setValue(user.MercId);
      dialog.componentInstance.User.get('MercId').disable();
      dialog.componentInstance.User.get('EcomAllowed').setValue(user.EcomAllowed);
      dialog.componentInstance.User.get('HybridAllowed').setValue(user.HybridAllowed);
      dialog.componentInstance.AdditionalData.codeMirror.setValue(user.AdditionalData.toString());
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateUser = {
          AuthId: user.AuthId,
          Name: dialog.componentInstance.User.get('Name').value,
          MercId: dialog.componentInstance.User.get('MercId').value,
          EcomAllowed: dialog.componentInstance.User.get('EcomAllowed').value,
          HybridAllowed: dialog.componentInstance.User.get('HybridAllowed').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
        } as User;
        this.admin.updateUser(updateUser).then(resolve => {
          this.admin.MerchantUsers.forEach(item => {
            if (user.AuthId === item.AuthId) {
              resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
              Object.assign(item, resolve);
            }
          });
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
          this.updateUser(updateUser);
        });
      }
    });
  }

  blockUsers(User: User) {
    const enabled = User.Enabled;
    this.admin.blockedUser(User.AuthId).then(resolve => {
      User.Enabled = resolve.Enabled;
    }).catch(reject => {
      User.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
    });
  }

  ngOnDestroy() {
    this.admin.MerchantDetail = null;
  }
}
