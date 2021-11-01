import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, Terminal} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ReferencesService} from '../../../../_services/references/references.service';

@Component({
  selector: 'app-terminals',
  templateUrl: './terminals.component.html',
  styleUrls: ['./terminals.component.scss']
})
export class TerminalsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['TerminalId', 'Name', 'Gate', 'Currency', 'Created', 'Updated', 'Settings', 'Action'];
  dataSource = new MatTableDataSource<Terminal>(this.admin.GATEWAY_TERMINALS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'terminals';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/terminals');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTerminals();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getTerminals() {
    this.message = 'Getting Terminals...';
    this.admin.getTerminals().then(resolve => {
      resolve.forEach(item => {
        if (!item.PrivateSettings) {
          item.PrivateSettings = JSON.stringify({}, null, 2);
        } else {
          item.PrivateSettings = JSON.stringify(item.PrivateSettings, null, 2);
        }
        if (!item.PublicSettings) {
          item.PublicSettings = JSON.stringify({}, null, 2);
        } else {
          item.PublicSettings = JSON.stringify(item.PublicSettings, null, 2);
        }
        item.Created = new Date(item.Created).toLocaleString('RU');
        item.Updated = new Date(item.Updated).toLocaleString('RU');
      });
      this.admin.GATEWAY_TERMINALS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Terminal>(this.admin.GATEWAY_TERMINALS_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'Id';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addTerminal() {
    this.references.getCurrencies().then(Currencies => {
      this.references.getGateType().then(Gates => {
        this.admin.getMerchants().then(Merchants => {
          this.admin.getAllGateAccesses().then(GateAccesses => {
            const dialog = this.app.dialogue('Terminal', 'add_circle',
              'Create Terminal', null, null, {
                edit: false,
                width: '40%',
                Submit: 'Create'
              });
            dialog.afterOpened().subscribe(() => {
              dialog.componentInstance.GateTypes = Gates;
              dialog.componentInstance.Currencies = Currencies;
              dialog.componentInstance.Merchants = Merchants;
              dialog.componentInstance.GateAccesses = GateAccesses;
            });
            dialog.afterClosed().subscribe(() => {
              if (dialog.componentInstance.Submit) {
                const MercId = dialog.componentInstance.Terminal.get('MercId').value;
                const NewTerminal = {
                  Name: dialog.componentInstance.Terminal.get('Name').value,
                  Gate: dialog.componentInstance.Terminal.get('Gate').value,
                  Currency: dialog.componentInstance.Terminal.get('Currency').value,
                  MercId: MercId ? MercId : null,
                  PrivateSettings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}'),
                  PublicSettings: JSON.parse(dialog.componentInstance.PublicSettings ? dialog.componentInstance.PublicSettings : '{}'),
                } as Terminal;
                this.admin.createTerminal(NewTerminal).then(resolve => {
                  resolve.PrivateSettings = JSON.stringify(resolve.PrivateSettings ? resolve.PrivateSettings : '{}', null, 2);
                  resolve.PublicSettings = JSON.stringify(resolve.PublicSettings ? resolve.PublicSettings : '{}', null, 2);
                  resolve.Created = new Date(resolve.Created).toLocaleString('RU');
                  resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
                  this.admin.GATEWAY_TERMINALS_DATA.push(resolve);
                  this.dataSource = new MatTableDataSource<Terminal>(this.admin.GATEWAY_TERMINALS_DATA);
                  this.sort.direction = 'asc';
                  this.sort.active = 'Id';
                  this.dataSource.sort = this.sort;
                  this.message = null;
                }).catch(reject => {
                  this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
                });
              }
            });
          }).catch(() => {
          });
        }).catch(() => {
        });
      }).catch(() => {
      });
    }).catch(() => {
    });
  }

  updateTerminal(terminal: Terminal) {
    this.references.getCurrencies()
      .then(Currencies => {
        this.references.getGateType()
          .then(Gate => {
            this.admin.getMerchants()
              .then(Merchants => {
                const dialog = this.app.dialogue('Terminal', 'build',
                  'Edit Terminal', null, null, {
                    edit: false,
                    width: '40%',
                    Submit: 'Save'
                  });
                dialog.afterOpened().subscribe(() => {
                  dialog.componentInstance.GateTypes = Gate;
                  dialog.componentInstance.Currencies = Currencies;
                  dialog.componentInstance.Merchants = Merchants;
                  dialog.componentInstance.Terminal.get('Name').setValue(terminal.Name);
                  dialog.componentInstance.Terminal.get('Gate').setValue(terminal.Gate);
                  dialog.componentInstance.Terminal.get('Gate').disable();
                  dialog.componentInstance.Terminal.get('Currency').setValue(terminal.Currency);
                  dialog.componentInstance.Terminal.get('Currency').disable();
                  dialog.componentInstance.Terminal.get('MercId').setValue(terminal.MercId);
                  dialog.componentInstance.Terminal.get('MercId').disable();
                  dialog.componentInstance.PublicSettings = terminal.PublicSettings;
                });
                dialog.afterClosed().subscribe(() => {
                  if (dialog.componentInstance.Submit) {
                    const UpdateTerminal = {
                      Id: terminal.Id,
                      Name: dialog.componentInstance.Terminal.get('Name').value,
                      Gate: dialog.componentInstance.Terminal.get('Gate').value,
                      Currency: dialog.componentInstance.Terminal.get('Currency').value,
                      MercId: dialog.componentInstance.Terminal.get('MercId').value,
                      PublicSettings: JSON.parse(dialog.componentInstance.PublicSettings ? dialog.componentInstance.PublicSettings : terminal.PublicSettings ? terminal.PublicSettings : '{}'),
                    } as Terminal;
                    if (dialog.componentInstance.additional['TerminalSettings']) {
                      UpdateTerminal.PrivateSettings = JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : terminal.PrivateSettings ? terminal.PrivateSettings : '{}');
                    }
                    this.admin.updateTerminal(UpdateTerminal)
                      .then(resolve => {
                        console.log(JSON.stringify(UpdateTerminal, null, 2));
                        console.log(JSON.stringify(resolve, null, 2));
                        this.admin.GATEWAY_TERMINALS_DATA.forEach(item => {
                          if (terminal.Id === item.Id) {
                            resolve.PublicSettings = JSON.stringify(resolve.PublicSettings ? resolve.PublicSettings : {}, null, 2);
                            resolve.Created = new Date(resolve.Created).toLocaleString('RU');
                            resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
                            Object.assign(item, resolve);
                          }
                        });
                        this.message = null;
                      })
                      .catch(() => {
                        this.updateTerminal(UpdateTerminal);
                      });
                  }
                });
              })
              .catch();
          })
          .catch();
      })
      .catch();
  }

  blockTerminal(Terminal: Terminal) {
    const enabled = Terminal.Enabled;
    this.admin.blockedTerminal(Terminal.Id).then(resolve => {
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
