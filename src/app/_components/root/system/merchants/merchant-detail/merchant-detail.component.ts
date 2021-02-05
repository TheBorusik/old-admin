import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, Merchant, Operator, Auth} from '../../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {animate, state, style, transition, trigger} from '@angular/animations';

@Component({
  selector: 'app-merchant-detail',
  templateUrl: './merchant-detail.component.html',
  styleUrls: ['./merchant-detail.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class MerchantDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  userDisplayedColumns: string[] = ['AuthId', 'Name', 'EcomAllowed', 'HybridAllowed', 'Created', 'Updated', 'AdditionalData', 'Action'];
  userDataSource = new MatTableDataSource<Auth>(this.admin.MerchantUsers);
  operatorDisplayedColumns: string[] = ['AuthId', 'Name', 'Created', 'Updated', 'AdditionalData', 'Action'];
  operatorDataSource = new MatTableDataSource<Operator>(this.admin.MerchantOperators);
  Merchant: FormGroup;
  editMerchant: boolean;
  userSort: MatSort;
  operatorSort: MatSort;

  @ViewChild('userSort', {static: false}) set sortUsers(userSort: MatSort) {
    this.userSort = userSort;
    this.userSort.direction = 'asc';
    this.userSort.active = 'AuthId';
    this.userDataSource.sort = this.userSort;
  }

  @ViewChild('operatorSort', {static: false}) set sortOperators(operatorSort: MatSort) {
    this.operatorSort = operatorSort;
    this.operatorSort.direction = 'asc';
    this.operatorSort.active = 'AuthId';
    this.operatorDataSource.sort = this.operatorSort;
  }

  constructor(private formBuilder: FormBuilder, public admin: AdminAreaService, public app: AppService) {
  }

  ngOnInit(): void {
    this.admin.UserDetail = null;
    if (this.admin.MerchantDetail) {
      this.getUsersByMerchant(this.admin.MerchantDetail.MercId);
      this.getOperatorsByMerchant(this.admin.MerchantDetail.MercId);
      this.Merchant = this.formBuilder.group({
        Name: [this.admin.MerchantDetail.Name, Validators.required],
        Company: [this.admin.MerchantDetail.Company, Validators.required],
        CompanyEng: [this.admin.MerchantDetail.CompanyEng, Validators.required],
        AgreementNumber: [this.admin.MerchantDetail.AgreementNumber, Validators.required],
        AgreementDate: [this.admin.MerchantDetail.AgreementDate, Validators.required],
        INN: [this.admin.MerchantDetail.INN, Validators.required],
        OKPP: [this.admin.MerchantDetail.OKPP, Validators.required],
        OGRN: [this.admin.MerchantDetail.OGRN, Validators.required],
        License: [this.admin.MerchantDetail.License, Validators.required],
        DirectorName: [this.admin.MerchantDetail.DirectorName, Validators.required],
        DirectorSurname: [this.admin.MerchantDetail.DirectorSurname, Validators.required],
        Phone: [this.admin.MerchantDetail.Phone, Validators.required],
        Email: [this.admin.MerchantDetail.Email, Validators.required],
      });
      this.Merchant.disable();
    }
  }

  ngAfterViewInit() {

  }

  goBack() {
    this.app.navigate('home/system/merchants');
    this.admin.MerchantDetail = null;
  }

  getUsersByMerchant(MercId: number) {
    this.admin.getMerchantUsers(MercId).then(resolve => {
      resolve.forEach(user => {
        user.Created = new Date(user.Created).toLocaleString();
        user.Updated = new Date(user.Updated).toLocaleString();
        user.AdditionalData = JSON.stringify(user.AdditionalData, null, 2);
      });
      resolve.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return 1;
        }
        if (a.AuthId < b.AuthId) {
          return -1;
        }
      });
      this.admin.MerchantUsers = resolve;
      this.userDataSource = new MatTableDataSource<Auth>(this.admin.MerchantUsers);
      this.userSort.direction = 'asc';
      this.userSort.active = 'AuthId';
      this.userDataSource.sort = this.userSort;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  getOperatorsByMerchant(MercId: number) {
    this.admin.getMerchantOperators(MercId).then(resolve => {
      resolve.forEach(operator => {
        operator.Created = new Date(operator.Created).toLocaleString();
        operator.Updated = new Date(operator.Updated).toLocaleString();
        operator.AdditionalData = JSON.stringify(operator.AdditionalData, null, 2);
      });
      resolve.sort((a, b) => {
        if (a.AuthId > b.AuthId) {
          return 1;
        }
        if (a.AuthId < b.AuthId) {
          return -1;
        }
      });
      this.admin.MerchantOperators = resolve;
      this.operatorDataSource = new MatTableDataSource<Operator>(this.admin.MerchantOperators);
      this.operatorSort.direction = 'asc';
      this.operatorSort.active = 'AuthId';
      this.operatorDataSource.sort = this.operatorSort;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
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
        } as Auth;
        this.admin.createAuth(NewUser).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantUsers.push(resolve);
          this.userDataSource = new MatTableDataSource<Auth>(this.admin.MerchantUsers);
          this.userSort.direction = 'asc';
          this.userSort.active = 'AuthId';
          this.userDataSource.sort = this.userSort;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateUser(user: Auth) {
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
        } as Auth;
        this.admin.updateAuth(updateUser).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantUsers.forEach(item => {
            if (resolve.AuthId === item.AuthId) {
              Object.assign(item, resolve);
            }
          });
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          this.updateUser(updateUser);
        });
      }
    });
  }

  blockUsers(User: Auth) {
    const enabled = User.Enabled;
    this.admin.authChangeActivity(User.AuthId).then(resolve => {
      User.Enabled = resolve.Enabled;
    }).catch(reject => {
      User.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addOperator() {
    const dialog = this.app.dialogue('Operator', 'add_circle',
      'Create Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('MercId').setValue(this.admin.MerchantDetail.MercId);
      dialog.componentInstance.Operator.get('MercId').disable();
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewOperator = {
          Name: dialog.componentInstance.Operator.get('Name').value,
          Surname: dialog.componentInstance.Operator.get('Surname').value,
          AuthId: dialog.componentInstance.Operator.get('AuthId').value,
          MercId: dialog.componentInstance.Operator.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue())
        } as Operator;
        this.admin.createOperator(NewOperator).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantOperators.push(resolve);
          this.operatorDataSource = new MatTableDataSource<Operator>(this.admin.MerchantOperators);
          this.operatorSort.direction = 'asc';
          this.operatorSort.active = 'AuthId';
          this.operatorDataSource.sort = this.operatorSort;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateOperator(operator: Operator) {
    const dialog = this.app.dialogue('Operator', 'border_color',
      'Edit Operator', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Operator.get('Name').setValue(operator.Name);
      dialog.componentInstance.Operator.get('Surname').setValue(operator.Surname);
      dialog.componentInstance.Operator.get('AuthId').setValue(operator.AuthId);
      dialog.componentInstance.Operator.get('AuthId').disable();
      dialog.componentInstance.Operator.get('MercId').setValue(this.admin.MerchantDetail.MercId);
      dialog.componentInstance.Operator.get('MercId').disable();
      dialog.componentInstance.AdditionalData.codeMirror.setValue(operator.AdditionalData.toString());
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateOperator = {
          AuthId: operator.AuthId,
          Name: dialog.componentInstance.Operator.get('Name').value,
          Surname: dialog.componentInstance.Operator.get('Surname').value,
          MercId: dialog.componentInstance.Operator.get('MercId').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
        } as Operator;
        this.admin.updateOperator(updateOperator).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantOperators.forEach(item => {
            if (operator.AuthId === item.AuthId) {
              Object.assign(item, resolve);
            }
          });
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  blockOperator(Operator: Operator) {
    const enabled = Operator.Enabled;
    this.admin.operatorChangeActivity(Operator.AuthId).then(resolve => {
      Operator.Enabled = resolve.Enabled;
    }).catch(reject => {
      Operator.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  validation() {

  }

  edit() {
    this.Merchant.enable();
    this.editMerchant = true;
  }

  save() {
    const updateMerchant = {
      MercId: this.admin.MerchantDetail.MercId,
      Name: this.Merchant.get('Name').value,
      Company: this.Merchant.get('Company').value,
      CompanyEng: this.Merchant.get('CompanyEng').value,
      AgreementNumber: this.Merchant.get('AgreementNumber').value,
      AgreementDate: this.Merchant.get('AgreementDate').value,
      INN: this.Merchant.get('INN').value,
      OKPP: this.Merchant.get('OKPP').value,
      OGRN: this.Merchant.get('OGRN').value,
      License: this.Merchant.get('License').value,
      DirectorName: this.Merchant.get('DirectorName').value,
      DirectorSurname: this.Merchant.get('DirectorSurname').value,
      Phone: this.Merchant.get('Phone').value,
      Email: this.Merchant.get('Email').value
    } as Merchant;
    this.admin.updateMerchant(updateMerchant).then(resolve => {
      resolve.Created = new Date(resolve.Created).toLocaleString();
      resolve.Updated = new Date(resolve.Updated).toLocaleString();
      this.admin.SYSTEM_MERCHANTS_DATA.forEach(item => {
        if (updateMerchant.MercId === item.MercId) {
          Object.assign(item, resolve);
          Object.assign(this.admin.MerchantDetail, resolve);
          this.Merchant.disable();
          this.editMerchant = false;
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  getUserSettings(User: Auth) {
    this.admin.UserDetail = User;
    this.app.navigate('home/system/merchants/' + this.admin.MerchantDetail.MercId + '/users/' + User.AuthId);
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'users': {
        this.userDataSource.filter = filterValue.trim().toLowerCase();
        if (this.userDataSource.paginator) {
          this.userDataSource.paginator.firstPage();
        }
        break;
      }
      case 'operators': {
        this.operatorDataSource.filter = filterValue.trim().toLowerCase();
        if (this.operatorDataSource.paginator) {
          this.operatorDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }

  ngOnDestroy() {
    this.admin.MerchantDetail = null;
  }
}
