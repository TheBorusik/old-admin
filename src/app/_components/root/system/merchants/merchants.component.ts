import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdapterHealth} from '../../../../_services/observer/observer.service';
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
  displayedColumns: string[] = ['MercID', 'Company', 'AgreementNumber', 'License', 'DirectorName', 'Contacts', 'Action'];
  merchants = {
    MercID: 356873,
    Company: 'NeoCompany',
    CompanyEng: 'NeoCompany',
    AgreementNumber: 'V3/N345WD',
    AgreementDate: '22.05.20',
    INN: '12345678912',
    OKPP: null,
    OGRN: null,
    License: null,
    DirectorName: 'Василий',
    DirectorSurname: 'Уткин',
    Phone: '+79123456789',
    Email: 'example@mail.ru',
    Blocked: true,
    AdditionalInfo: null
  };

  dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private adapterInfo: AdapterInfoService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'merchants';
  }

  ngOnInit(): void {
    // this.adapterInfo.sendCommand('UsersManager', 'GetUsers', {}).then(resolve => {
    //   console.log(resolve);
    // }).catch(reject => {
    //   console.log(reject);
    // });
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/merchants');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchants();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.message = 'Getting Merchants...';
    this.admin.SYSTEM_MERCHANTS_DATA = [this.merchants];
    this.dataSource = new MatTableDataSource<Merchant>(this.admin.SYSTEM_MERCHANTS_DATA);
    this.dataSource.sort = this.sort;
    this.message = null;
    // this.observer.getSystemServices().then((result: AdapterHealth[]) => {
    //   this.observer.SYSTEM_SERVICES_DATA = result;
    //   this.dataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
    //   this.dataSource.sort = this.sort;
    //   this.message = null;
    // }).catch(reject => {
    //   this.message = 'Error: ' + reject;
    // });
  }

  blockMerchant(service: AdapterHealth) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete service record "' + service.Type + ' (' + service.Name + ')" ?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        // this.observer.deleteAdapterHealth(service).then(result => {
        //   if (result === 'Success') {
        //     this.observer.SYSTEM_SERVICES_DATA.forEach((item, i) => {
        //       if (item === service) {
        //         this.observer.SYSTEM_SERVICES_DATA.splice(i, 1);
        //         this.dataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
        //         this.dataSource.sort = this.sort;
        //       }
        //     });
        //   }
        // }).catch(reject => {
        //   this.app.say('warn', 'Error: ' + reject, 100, undefined, undefined, 'OK');
        // });
      }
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
