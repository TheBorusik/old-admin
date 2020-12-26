import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {AdapterInfoService} from '../../../../_services/adapter-info/adapter-info.service';

@Component({
  selector: 'app-merchants',
  templateUrl: './merchants.component.html',
  styleUrls: ['./merchants.component.scss']
})
export class MerchantsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['MercId', 'Name', 'Company', 'AgreementNumber', 'AgreementDate', 'License', 'DirectorName', 'Contacts', 'Action'];
  dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
  @ViewChild(MatSort, {static: false}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private adapterInfo: AdapterInfoService) {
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
        this.sort.direction = 'asc';
        this.sort.active = 'MercId';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.message = 'Getting Merchants...';
    this.admin.getMerchants().then(resolve => {
      this.admin.SYSTEM_MERCHANTS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'MercId';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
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
        };
        this.adapterInfo.sendCommand('MerchantsManager', 'AddMerchant', NewMerchant).then(resolve => {
          this.admin.SYSTEM_MERCHANTS_DATA.push(resolve.Result.Merchant);
          this.dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
          this.sort.direction = 'asc';
          this.sort.active = 'MercId';
          this.dataSource.sort = this.sort;
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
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
        };
        this.adapterInfo.sendCommand('MerchantsManager', 'UpdateMerchant', {Merchant: updateMerchant}).then(resolve => {
          this.admin.SYSTEM_MERCHANTS_DATA.forEach(item => {
            if (merchant.MercId === item.MercId) {
              Object.assign(item, resolve.Result.Merchant);
            }
          });
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
        });
      }
    });
  }

  blockMerchant(Merchant: Merchant) {
    this.adapterInfo.sendCommand('MerchantsManager', 'ChangeActivity', {MercId: Merchant.MercId}).then(resolve => {
      Merchant.Enabled = resolve.Result.Enabled;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  getMerchantDetail(Merchant: Merchant) {
    this.getUsersByMerchant(Merchant.MercId);
    this.getOperatorsByMerchant(Merchant.MercId);
    this.admin.MerchantDetail = Merchant;
    this.app.navigate('home/system/merchants/' + Merchant.MercId);

  }

  getUsersByMerchant(MercId: number) {
    this.adapterInfo.sendCommand('UsersManager', 'GetUsersForMerchant', {MercId}).then(resolve => {
      resolve.Result.Users.forEach(user => {
        user.AdditionalData = JSON.stringify(user.AdditionalData, null, 2);
      });
      this.admin.MerchantUsers = resolve.Result.Users;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  getOperatorsByMerchant(MercId: number) {
    this.adapterInfo.sendCommand('OperatorsManager', 'GetOperatorsForMerchant', {MercId}).then(resolve => {
      resolve.Result.Operators.forEach(operator => {
        operator.AdditionalData = JSON.stringify(operator.AdditionalData, null, 2);
      });
      this.admin.MerchantOperators = resolve.Result.Operators;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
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
