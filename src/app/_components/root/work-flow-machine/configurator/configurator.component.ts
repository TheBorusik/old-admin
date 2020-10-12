import {Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, WfmProcess, WfmProcessVersion} from '../../../../_services/adminArea/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatAccordion} from '@angular/material/expansion';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-configurator',
  templateUrl: './configurator.component.html',
  styleUrls: ['./configurator.component.scss']
})
export class ConfiguratorComponent implements OnInit {
  dataSource = new MatTableDataSource<WfmProcess>(this.adminArea.WFM_PROCESSES_DATA);
  @ViewChild(MatAccordion) accordion: MatAccordion;

  message: string;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'configurator';
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.adminArea.linesUpdate();
      });
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/wfm/configurator');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProcesses();
        clearInterval(interval);
      }
    }, 100);
  }

  getProcesses() {
    this.message = 'Getting Processes...';
    this.adminArea.getWfmProcesses().then((result: WfmProcess[]) => {
      this.adminArea.WFM_PROCESSES_DATA = result;
      this.dataSource = new MatTableDataSource<WfmProcess>(this.adminArea.WFM_PROCESSES_DATA);
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  getProcessConfiguration(process: WfmProcess, version: WfmProcessVersion) {
    this.adminArea.getProcessConfiguration(process, version.Version).then(result => {
      const id = result.Name.replace(/\s/g, '') + '-' + version.Version;
      this.adminArea.wfmProcessConfigure = result.Name + ' - ' + version.Version;
      this.app.navigate('/home/wfm/configurator', id);
    });
  }

  createProcess(description?: string) {
    const dialog = this.app.dialogue('InputRequestTow', 'add_circle', 'Add new Process', null, null,
      {InputOne: 'Name', InputTow: 'Description'});
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.InputRequestTow.get('InputTow').setValue(description);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
        const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
        let canCreate = true;
        this.adminArea.WFM_PROCESSES_DATA.forEach(item => {
          console.log(item.Name, Name);
          if (item.Name === Name) {
            canCreate = false;
          }
        });
        if (canCreate) {
          this.adminArea.createProcess(Name, Description).then(() => {
            const newProcess = {
              Name,
              Description,
              Versions: new Array<WfmProcessVersion>()
            } as WfmProcess;
            this.adminArea.WFM_PROCESSES_DATA.push(newProcess);
            this.dataUpdate();
          }).catch(reject => {
            this.createProcess(Description);
            this.app.say('warn', 'Server say: ' + reject, 100, undefined, undefined, 'OK');
          });
        } else {
          this.createProcess(Description);
          this.app.say('warn', 'Process "' + Name + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  createProcessVersion(Process: WfmProcess) {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add new Version', 'New version');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const version = dialog.componentInstance.InputRequest;
        let canCreate = true;
        Process.Versions.forEach(item => {
          if (item.Version === version) {
            canCreate = false;
          }
        });
        if (canCreate) {
          let newProcess = Process;
          newProcess.Version = version;
          newProcess.Locked = false;
          newProcess.Enable = true;
          this.adminArea.createProcessVersion(Process.Name, version).then(resolve => {
            Process.Versions.push(resolve);
            Process.Versions.sort((a, b) => {
              if (a.Version > b.Version) {
                return -1;
              }
              if (a.Version < b.Version) {
                return 1;
              }
            });
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
          });
        } else {
          this.createProcessVersion(Process);
          this.app.say('warn', 'Version "' + version + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  lockUnlockProcessVersion(process: WfmProcess, version: WfmProcessVersion) {
    if (version.Locked) {
      this.adminArea.unlockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = false;
        }
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    } else {
      this.adminArea.lockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = true;
        }
      });
    }
  }

  enableDisableProcessVersion(process: WfmProcess, version: WfmProcessVersion, isEnable: boolean) {
    const Enable = !isEnable;
    this.adminArea.enableProcess(process.Name, version.Version, Enable).then(result => {
      if (result === 'Success') {
        version.Enable = Enable;
      }
    });
  }

  setDefaultProcessVersion(process: WfmProcess, version: WfmProcessVersion) {
    if (version.IsDefault) {
      return;
    } else {
      this.adminArea.setProcessDefaultVersion(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          process.Versions.forEach(item => {
            item.IsDefault = false;
          });
          version.IsDefault = true;
        }
      });
    }
  }

  removeProcess(Process: string) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Process "' + Process + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.removeProcess(Process).then(resolve => {
          if (resolve === 'Success') {
            this.adminArea.WFM_PROCESSES_DATA.forEach((item, i) => {
              if (item.Name === Process) {
                this.adminArea.WFM_PROCESSES_DATA.splice(i, 1);
              }
            });
            this.dataUpdate();
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
        });
      }
    });
  }

  dataUpdate() {
    this.adminArea.WFM_PROCESSES_DATA.sort((a, b) => {
      if (a.Name > b.Name) {
        return -1;
      }
      if (a.Name < b.Name) {
        return 1;
      }
    });
    this.adminArea.WFM_PROCESSES_DATA.forEach(process => {
      process.Versions.sort((a, b) => {
        if (a.Version > b.Version) {
          return -1;
        }
        if (a.Version < b.Version) {
          return 1;
        }
      });
    });
    this.dataSource = new MatTableDataSource<WfmProcess>(this.adminArea.WFM_PROCESSES_DATA);
  }
}
