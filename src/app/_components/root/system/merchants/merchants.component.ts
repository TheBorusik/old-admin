import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Merchant, Operator, User} from '../../../../_services/admin-area/admin-area.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';

@Component({
  selector: 'app-merchants',
  templateUrl: './merchants.component.html',
  styleUrls: ['./merchants.component.scss']
})
export class MerchantsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['MercId', 'Name', 'Company', 'AgreementNumber', 'AgreementDate', 'License', 'DirectorName', 'Contacts', 'Created', 'Updated', 'Action'];
  dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
  userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);
  operatorDataSource = new MatTableDataSource<Operator>(this.admin.MerchantOperators);

  @ViewChild(MatSort, {static: false}) sort: MatSort;
  AdditionalData: CodemirrorComponent;

  @ViewChild('AdditionalData', {static: false}) set codeMirror(AdditionalData: CodemirrorComponent) {
    this.AdditionalData = AdditionalData;
    if (this.admin.UserDetail && this.AdditionalData) {
      this.AdditionalData.codeMirror.setValue(this.admin.UserDetail.AdditionalData);
    }
  }

  message: string;

  Merchant: FormGroup;
  User: FormGroup;
  editMerch: boolean;
  editAuth: boolean;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'merchants';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/merchants');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchants();
        // this.sort.direction = 'asc';
        // this.sort.active = 'MercId';
        // this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.message = 'Getting Merchants...';
    this.admin.MerchantDetail = null;
    this.admin.UserDetail = null;
    this.admin.getMerchants().then(resolve => {
      resolve.forEach(item => {
        item['ViewAgreementDate'] = new Date(item.AgreementDate).toLocaleString();
        item.Created = new Date(item.Created).toLocaleString();
        item.Updated = new Date(item.Updated).toLocaleString();
      });
      resolve.sort((a, b) => {
        if (a.MercId > b.MercId) {
          return 1;
        }
        if (a.MercId < b.MercId) {
          return -1;
        }
      })
      this.admin.SYSTEM_MERCHANTS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
      // this.sort.direction = 'asc';
      // this.sort.active = 'MercId';
      // this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  getUsersByMerchant(MercId: number) {
    this.admin.getMerchantUsers(MercId).then(resolve => {
      resolve.forEach(user => {
        user.Created = new Date(user.Created).toLocaleString();
        user.Updated = new Date(user.Updated).toLocaleString();
        user.AdditionalData = JSON.stringify(user.AdditionalData, null, 2);
      });
      this.admin.MerchantUsers = resolve;
      this.userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);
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
      this.admin.MerchantOperators = resolve;
      this.operatorDataSource = new MatTableDataSource<Operator>(this.admin.MerchantOperators);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  merchantDetail(Merchant: Merchant) {
    // this.getUsersByMerchant(Merchant.MercId);
    // this.getOperatorsByMerchant(Merchant.MercId);
    this.Merchant = this.formBuilder.group({
      Name: [Merchant.Name, Validators.required],
      Company: [Merchant.Company, Validators.required],
      CompanyEng: [Merchant.CompanyEng, Validators.required],
      AgreementNumber: [Merchant.AgreementNumber, Validators.required],
      AgreementDate: [Merchant.AgreementDate, Validators.required],
      INN: [Merchant.INN, Validators.required],
      OKPP: [Merchant.OKPP, Validators.required],
      OGRN: [Merchant.OGRN, Validators.required],
      License: [Merchant.License, Validators.required],
      DirectorName: [Merchant.DirectorName, Validators.required],
      DirectorSurname: [Merchant.DirectorSurname, Validators.required],
      Phone: [Merchant.Phone, Validators.required],
      Email: [Merchant.Email, Validators.required],
    });
    this.Merchant.disable();
    this.admin.MerchantDetail = Merchant;
  }

  userDetail(User: User) {
    this.User = this.formBuilder.group({
      Name: [User.Name, Validators.required],
      AuthId: [User.AuthId, Validators.required],
      MercId: [User.MercId, Validators.required],
      EcomAllowed: [User.EcomAllowed],
      HybridAllowed: [User.HybridAllowed]
    });
    this.User.disable();
    this.admin.UserDetail = User;
  }

  validation() {

  }

  editMerchant() {
    this.Merchant.enable();
    this.editMerch = true;
  }

  saveMerchant() {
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
          this.editMerch = false;
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  editUser() {
    this.User.get('Name').enable();
    this.User.get('EcomAllowed').enable();
    this.User.get('HybridAllowed').enable();
    this.editAuth = true;
  }

  saveUser() {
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
          this.editAuth = false;
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addMerchant() {
    const dialog = this.app.dialogue('Merchant', 'add_circle',
      'Create Merchant', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewMerchant = {
          Name: dialog.componentInstance.Merchant.get('Name').value,
          Company: dialog.componentInstance.Merchant.get('Company').value,
          CompanyEng: dialog.componentInstance.Merchant.get('CompanyEng').value,
          AgreementNumber: dialog.componentInstance.Merchant.get('AgreementNumber').value,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value,
          INN: dialog.componentInstance.Merchant.get('INN').value,
          OKPP: dialog.componentInstance.Merchant.get('OKPP').value,
          OGRN: dialog.componentInstance.Merchant.get('OGRN').value,
          License: dialog.componentInstance.Merchant.get('License').value,
          DirectorName: dialog.componentInstance.Merchant.get('DirectorName').value,
          DirectorSurname: dialog.componentInstance.Merchant.get('DirectorSurname').value,
          Phone: dialog.componentInstance.Merchant.get('Phone').value,
          Email: dialog.componentInstance.Merchant.get('Email').value
        } as Merchant;
        this.admin.createMerchant(NewMerchant).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          this.admin.SYSTEM_MERCHANTS_DATA.push(resolve);
          this.dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
          this.sort.direction = 'asc';
          this.sort.active = 'MercId';
          this.dataSource.sort = this.sort;
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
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
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
          this.admin.MerchantUsers.push(resolve);
          this.userDataSource = new MatTableDataSource<User>(this.admin.MerchantUsers);
          // this.userSort.direction = 'asc';
          // this.userSort.active = 'AuthId';
          // this.userDataSource.sort = this.userSort;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  updateMerchant(merchant: Merchant) {
    const dialog = this.app.dialogue('Merchant', 'border_color',
      'Edit Merchant', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Merchant.get('Name').setValue(merchant.Name);
      dialog.componentInstance.Merchant.get('Company').setValue(merchant.Company);
      dialog.componentInstance.Merchant.get('CompanyEng').setValue(merchant.CompanyEng);
      dialog.componentInstance.Merchant.get('AgreementNumber').setValue(merchant.AgreementNumber);
      dialog.componentInstance.Merchant.get('AgreementDate').setValue(merchant.AgreementDate);
      dialog.componentInstance.Merchant.get('INN').setValue(merchant.INN);
      dialog.componentInstance.Merchant.get('OKPP').setValue(merchant.OKPP);
      dialog.componentInstance.Merchant.get('OGRN').setValue(merchant.OGRN);
      dialog.componentInstance.Merchant.get('License').setValue(merchant.License);
      dialog.componentInstance.Merchant.get('DirectorName').setValue(merchant.DirectorName);
      dialog.componentInstance.Merchant.get('DirectorSurname').setValue(merchant.DirectorSurname);
      dialog.componentInstance.Merchant.get('Phone').setValue(merchant.Phone);
      dialog.componentInstance.Merchant.get('Email').setValue(merchant.Email);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateMerchant = {
          MercId: merchant.MercId,
          Name: dialog.componentInstance.Merchant.get('Name').value,
          Company: dialog.componentInstance.Merchant.get('Company').value,
          CompanyEng: dialog.componentInstance.Merchant.get('CompanyEng').value,
          AgreementNumber: dialog.componentInstance.Merchant.get('AgreementNumber').value,
          AgreementDate: dialog.componentInstance.Merchant.get('AgreementDate').value,
          INN: dialog.componentInstance.Merchant.get('INN').value,
          OKPP: dialog.componentInstance.Merchant.get('OKPP').value,
          OGRN: dialog.componentInstance.Merchant.get('OGRN').value,
          License: dialog.componentInstance.Merchant.get('License').value,
          DirectorName: dialog.componentInstance.Merchant.get('DirectorName').value,
          DirectorSurname: dialog.componentInstance.Merchant.get('DirectorSurname').value,
          Phone: dialog.componentInstance.Merchant.get('Phone').value,
          Email: dialog.componentInstance.Merchant.get('Email').value
        } as Merchant;
        this.admin.updateMerchant(updateMerchant).then(resolve => {
          resolve.Created = new Date(resolve.Created).toLocaleString();
          resolve.Updated = new Date(resolve.Updated).toLocaleString();
          this.admin.SYSTEM_MERCHANTS_DATA.forEach(item => {
            if (merchant.MercId === item.MercId) {
              Object.assign(item, resolve);
            }
          });
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  blockMerchant(Merchant: Merchant) {
    const enabled = Merchant.Enabled;
    this.admin.blockedMerchant(Merchant.MercId).then(resolve => {
      Merchant.Enabled = resolve.Enabled;
    }).catch(reject => {
      Merchant.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  blockUsers(User: User) {
    const enabled = User.Enabled;
    this.admin.blockedUser(User.AuthId).then(resolve => {
      User.Enabled = resolve.Enabled;
    }).catch(reject => {
      User.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  getMerchantDetail(Merchant: Merchant) {
    this.admin.MerchantDetail = Merchant;
    this.app.navigate('home/system/merchants/' + Merchant.MercId);
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'merchant': {
        this.dataSource.filter = filterValue.trim().toLowerCase();
        if (this.dataSource.paginator) {
          this.dataSource.paginator.firstPage();
        }
        break;
      }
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

}
