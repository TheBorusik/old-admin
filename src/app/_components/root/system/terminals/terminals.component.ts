import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, Merchant, Terminal} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdapterInfoService} from '../../../../_services/adapter-info/adapter-info.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-terminals',
  templateUrl: './terminals.component.html',
  styleUrls: ['./terminals.component.scss']
})
export class TerminalsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['TerminalId', 'Gate', 'Currency', 'Settings', 'Action'];
  dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private adapterInfo: AdapterInfoService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'terminals';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/terminals');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getMerchants();
        this.sort.direction = 'asc';
        this.sort.active = 'TerminalId';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getMerchants() {
    this.message = 'Getting Terminals...';
    this.adapterInfo.sendCommand('TerminalsManager', 'GetAllTerminals', {}).then(resolve => {
      resolve.Result.Terminals.forEach(item => {
        item.Settings = JSON.stringify(item.Settings, null, 2);
      });
      this.admin.SYSTEM_TERMINALS_DATA = resolve.Result.Terminals;
      this.dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'TerminalId';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  addTerminal() {
    const dialog = this.app.dialogue('Terminal', 'add_circle',
      'Create Terminal', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewTerminal = {
          Gate: dialog.componentInstance.Terminal.get('Gate').value,
          Currency: dialog.componentInstance.Terminal.get('Currency').value,
          Settings: JSON.parse(dialog.componentInstance.Setting.codeMirror.getValue()),
        };
        this.adapterInfo.sendCommand('TerminalsManager', 'AddTerminal', NewTerminal).then(resolve => {
          resolve.Result.Terminal.Settings = JSON.stringify(resolve.Result.Terminal.Settings, null, 2);
          this.admin.SYSTEM_TERMINALS_DATA.push(resolve.Result.Terminal);
          this.dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
          this.sort.direction = 'asc';
          this.sort.active = 'TerminalId';
          this.dataSource.sort = this.sort;
          this.message = null;
        }).catch(reject => {
          this.message = 'Error: ' + reject;
        });
      }
    });
  }

  updateTerminal(terminal: Terminal) {
    const dialog = this.app.dialogue('Terminal', 'build',
      'Edit Terminal', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Terminal.get('Gate').setValue(terminal.Gate);
      dialog.componentInstance.Terminal.get('Currency').setValue(terminal.Currency);
      dialog.componentInstance.Setting.codeMirror.setValue(terminal.Settings.toString());
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateTerminal = {
          TerminalId: terminal.TerminalId,
          Gate: dialog.componentInstance.Terminal.get('Gate').value,
          Currency: dialog.componentInstance.Terminal.get('Currency').value,
          Settings: JSON.parse(dialog.componentInstance.Setting.codeMirror.getValue()),
        };
        this.adapterInfo.sendCommand('TerminalsManager', 'UpdateTerminal', {Terminal: updateTerminal}).then(resolve => {
          this.admin.SYSTEM_TERMINALS_DATA.forEach(item => {
            if (terminal.TerminalId === item.TerminalId) {
              resolve.Result.Terminal.Settings = JSON.stringify(resolve.Result.Terminal.Settings, null, 2);
              Object.assign(item, resolve.Result.Terminal);
            }
          });
          this.message = null;
        }).catch(reject => {
          this.message = 'Error: ' + reject;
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

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
