import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, Terminal} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {RateFactoryService} from '../../../../_services/rate-factory/rate-factory.service';

@Component({
  selector: 'app-terminals',
  templateUrl: './terminals.component.html',
  styleUrls: ['./terminals.component.scss']
})
export class TerminalsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['TerminalId', 'Name', 'Gate', 'Currency', 'Created', 'Updated', 'Settings', 'Action'];
  dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private rateFactory: RateFactoryService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'terminals';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/terminals');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTerminals();
        this.sort.direction = 'asc';
        this.sort.active = 'TerminalId';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getTerminals() {
    this.message = 'Getting Terminals...';
    this.admin.getTerminals().then(resolve => {
      resolve.forEach(item => {
        if (!item.Settings) {
          item.Settings = JSON.stringify({}, null, 2);
        } else {
          item.Settings = JSON.stringify(item.Settings, null, 2);
        }
        item.Created = new Date(item.Created).toLocaleString();
        item.Updated = new Date(item.Updated).toLocaleString();
      });
      this.admin.SYSTEM_TERMINALS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'TerminalId';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addTerminal() {
    this.rateFactory.getCurrencies().then(Currencies => {
      this.rateFactory.getGateType().then(Gates => {
        const dialog = this.app.dialogue('Terminal', 'add_circle',
          'Create Terminal', null, null, {
            edit: false,
            width: '40%',
            Submit: 'Create'
          });
        dialog.afterOpened().subscribe(() => {
          dialog.componentInstance.GateTypes = Gates;
          dialog.componentInstance.Currencies = Currencies;
        });
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const NewTerminal = {
              Name: dialog.componentInstance.Terminal.get('Name').value,
              Gate: dialog.componentInstance.Terminal.get('Gate').value,
              Currency: dialog.componentInstance.Terminal.get('Currency').value,
              Settings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}'),
            } as Terminal;
            this.admin.createTerminal(NewTerminal).then(resolve => {
              resolve.Settings = JSON.stringify(resolve.Settings, null, 2);
              resolve.Created = new Date(resolve.Created).toLocaleString();
              resolve.Updated = new Date(resolve.Updated).toLocaleString();
              this.admin.SYSTEM_TERMINALS_DATA.push(resolve);
              this.dataSource = new MatTableDataSource<Terminal>(this.admin.SYSTEM_TERMINALS_DATA);
              this.sort.direction = 'asc';
              this.sort.active = 'TerminalId';
              this.dataSource.sort = this.sort;
              this.message = null;
            }).catch(reject => {
              this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
            });
          }
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  updateTerminal(terminal: Terminal) {
    this.rateFactory.getCurrencies().then(Currencies => {
      this.rateFactory.getGateType().then(Gate => {
        const dialog = this.app.dialogue('Terminal', 'build',
          'Edit Terminal', null, null, {
            edit: false,
            width: '40%',
            Submit: 'Save'
          });
        dialog.afterOpened().subscribe(() => {
          dialog.componentInstance.GateTypes = Gate;
          dialog.componentInstance.Currencies = Currencies;
          dialog.componentInstance.Terminal.get('Name').setValue(terminal.Name);
          dialog.componentInstance.Terminal.get('Gate').setValue(terminal.Gate);
          dialog.componentInstance.Terminal.get('Currency').setValue(terminal.Currency);
          dialog.componentInstance.Setting = terminal.Settings;
        });
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            const updateTerminal = {
              TerminalId: terminal.TerminalId,
              Name: dialog.componentInstance.Terminal.get('Name').value,
              Gate: dialog.componentInstance.Terminal.get('Gate').value,
              Currency: dialog.componentInstance.Terminal.get('Currency').value,
              Settings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}'),
            } as Terminal;
            this.admin.updateTerminal(updateTerminal).then(resolve => {
              this.admin.SYSTEM_TERMINALS_DATA.forEach(item => {
                if (terminal.TerminalId === item.TerminalId) {
                  resolve.Settings = JSON.stringify(resolve.Settings, null, 2);
                  resolve.Created = new Date(resolve.Created).toLocaleString();
                  resolve.Updated = new Date(resolve.Updated).toLocaleString();
                  Object.assign(item, resolve);
                }
              });
              this.message = null;
            }).catch(reject => {
              this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
              this.updateTerminal(updateTerminal);
            });
          }
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  blockTerminal(Terminal: Terminal) {
    const enabled = Terminal.Enabled;
    this.admin.blockedTerminal(Terminal.TerminalId).then(resolve => {
      Terminal.Enabled = resolve.Enabled;
    }).catch(reject => {
      Terminal.Enabled = enabled;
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
