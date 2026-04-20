import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Fraud} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-fraud',
  templateUrl: './fraud.component.html',
  styleUrls: ['./fraud.component.scss']
})
export class FraudComponent implements OnInit {
  displayedColumns: string[] = ['Id', 'Name', 'MercId', 'Description', 'Settings', 'Action'];
  dataSource = new MatTableDataSource<Fraud>(this.admin.GATEWAY_FRAUD_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'fraud';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/fraud');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getFrauds();
        clearInterval(interval);
      }
    }, 100);
  }

  getFrauds() {
    this.message = 'Getting Frauds...';
    this.admin.getScanFraudAll().then(resolve => {
      resolve.forEach(item => {
        if (!item.Settings) {
          item.Settings = JSON.stringify({}, null, 2);
        } else {
          item.Settings = JSON.stringify(item.Settings, null, 2);
        }
      });
      this.admin.GATEWAY_FRAUD_DATA = resolve;
      this.admin.GATEWAY_FRAUD_DATA.sort((a, b) => {
        if (a.Id > b.Id) {
          return -1;
        }
        if (a.Id < b.Id) {
          return 1;
        }
      });
      this.dataSource = new MatTableDataSource<Fraud>(this.admin.GATEWAY_FRAUD_DATA);
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addFraud() {
    this.admin.getMerchants().then(Merchants => {
      const dialog = this.app.dialogue('Fraud', 'add_circle',
        'Create Fraud', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Merchants = Merchants;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewFraud = {
            Name: dialog.componentInstance.Fraud.get('Name').value,
            MercId: dialog.componentInstance.Fraud.get('MercId').value,
            Description: dialog.componentInstance.Fraud.get('Description').value,
            Settings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}')
          };
          this.admin.addScanFraud(NewFraud).then(resolve => {
            this.admin.GATEWAY_FRAUD_DATA.push(resolve);
            this.admin.GATEWAY_FRAUD_DATA.sort((a, b) => {
              if (a.Id > b.Id) {
                return -1;
              }
              if (a.Id < b.Id) {
                return 1;
              }
            });
            this.dataSource = new MatTableDataSource<Fraud>(this.admin.GATEWAY_FRAUD_DATA);
            this.dataSource.sort = this.sort;
            this.message = null;
          });
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  updateFraud(Fraud: Fraud) {
    this.admin.getMerchants().then(Merchants => {
      const dialog = this.app.dialogue('Fraud', 'build',
        'Edit Fraud', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Save'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Merchants = Merchants;
        dialog.componentInstance.Fraud.get('Name').setValue(Fraud.Name);
        dialog.componentInstance.Fraud.get('Description').setValue(Fraud.Description);
        dialog.componentInstance.Fraud.get('MercId').setValue(Fraud.MercId);
        dialog.componentInstance.Fraud.get('MercId').disable();
        dialog.componentInstance.Setting = Fraud.Settings;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const updateFraud = {
            Id: Fraud.Id,
            Name: dialog.componentInstance.Fraud.get('Name').value,
            MercId: dialog.componentInstance.Fraud.get('MercId').value,
            Description: dialog.componentInstance.Fraud.get('Description').value,
            Settings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}')
          } as Fraud;
          this.admin.updateScanFraud(updateFraud).then(resolve => {
            this.admin.GATEWAY_FRAUD_DATA.forEach(item => {
              if (Fraud.Id === item.Id) {
                resolve.Settings = JSON.stringify(resolve.Settings, null, 2);
                Object.assign(item, resolve);
              }
            });
            this.message = null;
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
            this.updateFraud(updateFraud);
          });
        }
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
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
