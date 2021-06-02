import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatAccordion} from '@angular/material/expansion';
import {AppService} from '../../../../_services/app/app.service';
import {Process, ProcessVersion, StageData, WfmService} from '../../../../_services/wfm/wfm.service';
import {MatTreeNestedDataSource} from '@angular/material/tree';
import {NestedTreeControl} from '@angular/cdk/tree';

@Component({
  selector: 'app-configurator',
  templateUrl: './configurator.component.html',
  styleUrls: ['./configurator.component.scss']
})
export class ConfiguratorComponent implements OnInit {
  objectKeys = Object.keys;
  dataSource = new MatTableDataSource<Process>(this.wfm.PROCESSES_DATA);
  @ViewChild(MatAccordion) accordion: MatAccordion;

  message: string;


  ViewList: string;
  treeControl = new NestedTreeControl<{
    Name: string,
    Childes: [],
    Processes: []
  }>(node => node.Childes);
  treeSource = new MatTreeNestedDataSource<{
    Name: string,
    Childes: [],
    Processes: []
  }>();

  PreviewProcesses = new Array<Process>();

  Names: string[] = [];

  constructor(public app: AppService, public wfm: WfmService) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'configurator';
    this.ViewList = 'false';
  }

  hasChild = (_: number, node: {
    Name: string,
    Childes: [],
    Processes: []
  }) => !!node.Childes && node.Childes.length > 0;

  ngOnInit(): void {
    if (!this.wfm.ProcessConfigureName) {
      this.app.navigate('home/wfm/configurator');
    }
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        // this.getProcesses(!this.wfm.PROCESSES_DATA);
        clearInterval(interval);
      }
    }, 100);
  }

  getProcesses(update: boolean) {
    if (update) {
      this.message = 'Getting Processes...';
      this.wfm.getWfmProcesses().then((result: Process[]) => {
        this.wfm.PROCESSES_DATA = result;
        this.dataSource = new MatTableDataSource<Process>(this.wfm.PROCESSES_DATA);
        this.Names = new Array<string>();
        this.message = null;
        this.wfm.ProcessUpdated = new Date().toLocaleString();
        this.wfm.updateProcessTree(this.wfm.PROCESSES_DATA).then(resolve => {
          this.treeSource.data = resolve;
          this.treeControl.dataNodes = resolve;
        });
        this.app.getStorage('ViewList').then(result => {
          this.ViewList = result ? result : 'false';
        });
      }).catch(reject => {
        // console.log(reject);
        this.message = 'Error: ' + reject;
      });
    } else {
      this.dataUpdate();
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  subProcessConfigure(Stage) {
    if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.goConfigure(Stage);
        }
      });
    } else {
      this.goConfigure(Stage);
    }
  }

  goConfigure(Stage: StageData) {
    this.PreviewProcesses.push(this.wfm.ProcessConfigure);
    this.wfm.PreviewProcess = this.wfm.ProcessConfigure;
    this.wfm.PROCESSES_DATA.forEach(process => {
      if (process.Name === Stage.ProcessName) {
        process.Versions.forEach(version => {
          if (this.wfm.ProcessConfigure.Name !== Stage.ProcessName) {
            if (version.Version && version.Version === Stage.ProcessVersion) {
              const process = {
                Name: Stage.ProcessName
              } as Process;
              this.wfm.lineRemove();
              this.wfm.getProcessConfiguration(process, Stage.ProcessVersion).then(result => {
                const id = result.Name.replace(/\s/g, '') + '-' + Stage.ProcessVersion;
                this.wfm.ProcessConfigureName = result.Name + ' - ' + Stage.ProcessVersion;
                this.app.navigate('/home/wfm/configurator', id);
                this.wfm.ProcessConfigure['Saved'] = true;
                setTimeout(() => {
                  this.wfm.lineCreate();
                }, 100);
              });
            }
          } else {
            this.app.say('accent', 'We are already in this process');
          }
        });
      }
    });
  }

  getProcessConfiguration(process: Process, version: ProcessVersion) {
    this.wfm.getProcessConfiguration(process, version.Version).then(result => {
      const id = result.Name.replace(/\s/g, '') + '-' + version.Version;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + version.Version;
      this.app.navigate('/home/wfm/configurator', id);
    });
  }

  createProcess(description?: string) {
    const dialog = this.app.dialogue('InputRequestTow', 'add_circle', 'Add New Process', null, null,
      {InputOne: 'Name', InputTow: 'Description'});
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.InputRequestTow.get('InputTow').setValue(description);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
        const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
        let canCreate = true;
        this.wfm.PROCESSES_DATA.forEach(item => {
          if (item.Name === Name) {
            canCreate = false;
          }
        });
        if (canCreate) {
          this.wfm.createProcess(Name, Description).then(() => {
            const newProcess = {
              Name,
              Description,
              Versions: new Array<ProcessVersion>()
            } as Process;
            this.wfm.createProcessVersion(newProcess.Name, 'NEW').then(newVersion => {
              newProcess.Versions.push(newVersion);
              this.wfm.PROCESSES_DATA.push(newProcess);
              this.setDefaultProcessVersion(newProcess, newVersion);
              this.wfm.loadProcessVersion('nVTLitswFP0Vo25mIFPsJB5adxWSBgp' +
                'JG5pMu9FGsZVEjC0ZSSaThiy6GOg3dNHN/MAUWiilj19Q/qiS7DiJk0Ao2Ng6995zr' +
                '44OWoLXKMEgAG1GJ2SacSQJoxC2MjkTEN6kEZIY1MA7zIUO6ERPr3osvMURCCYoFrg' +
                'GXlI0jjWJ5Jle9dHdgBPGiVyAwK+BDpJI1y0hGEo0xeI9HhsIgiCHuMx/B0wQ29yu7' +
                'vSn7tUgWOifK8+t+yu9aLOYcQ1A8MRvtzodHwKNtjhnc5HXqc/qj/qlHtVv9U095li' +
                'PUPyK2jLJUltioDeZtBjKJINgtTIN1MP6o/qrvq/vTw3lN8upnvnVobrXvud1NJmh+' +
                'rL+pH6or+rnZo5DMs9zzyQ7sq1Duka9pHt+3azQud1Oo9E8FKyy4/PEOrq/c3U21QP' +
                'OQiz2zWCSR4sU2+wpJ5GlGM7Y3ETMvNZhW6iHxjg2eG7EwmFD8iGnSAgl5RQFWjfNj' +
                'edtRsX1pe83zrfVhfdtgZePZFybpbZbyVVYeTOFODD4MOQkzaXgWGacOrpP9WQ18sK' +
                'SlEKMOKJiwnhSyF45rz66xW+xyGI5QIuYoWinzT5Rl1AUnzq7/6M54so2SxJEo1IWW' +
                '2zYi8AJ+t01pGJOZDhzLi6E5IROL/PJ2izClzq61K/jhEhgZxsQT4dZaCwVOE4hb67' +
                'vVi+rrSmN8ATpssDZPYddSYrMlY7Q/d0Xu7A+1jdhn0VkshiRBOuDTlJ9z7mu613ZZ' +
                '+S6gX3MjYmEPC939Q8=').then(process => {
                newVersion['ProcessConfig'] = process['ProcessConfig'];
                newVersion['LastModifyTimeStamp'] = newVersion['ModifyTimeStamp'];
                // console.log(newVersion);
                // console.log(process);
                this.wfm.storeProcessVersion(newVersion as unknown as Process).then().catch();
              });
              this.dataUpdate();
            }).catch(reject => {
              this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
            });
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

  createProcessVersion(Process: Process) {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add New Version', 'New version');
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
          this.wfm.createProcessVersion(Process.Name, version).then(resolve => {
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

  lockUnlockProcessVersion(process: Process, version: ProcessVersion) {
    if (version.Locked) {
      this.wfm.unlockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = false;
        }
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    } else {
      this.wfm.lockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = true;
        }
      });
    }
  }

  enableDisableProcessVersion(process: Process, version: ProcessVersion, isEnable: boolean) {
    const Enable = !isEnable;
    this.wfm.enableProcess(process.Name, version.Version, Enable).then(result => {
      if (result === 'Success') {
        version.Enable = Enable;
      }
    });
  }

  setDefaultProcessVersion(process: Process, version: ProcessVersion) {
    if (version.IsDefault) {
      return;
    } else {
      this.wfm.setProcessDefaultVersion(process.Name, version.Version).then(result => {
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
        this.wfm.removeProcess(Process).then(resolve => {
          if (resolve === 'Success') {
            this.wfm.PROCESSES_DATA.forEach((item, i) => {
              if (item.Name === Process) {
                this.wfm.PROCESSES_DATA.splice(i, 1);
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

  selectProcess(event, Process: string) {
    if (event.checked) {
      this.Names.push(Process);
    } else {
      this.Names.forEach((Name, i) => {
        if (Process === Name) {
          this.Names.splice(i, 1);
        }
      });
    }
  }

  // deprecated
  // exportProcesses(Names?: string[]) {
  //   const dialog = this.app.dialogue('ExportProcesses', this.Names.length > 0 ? 'library_add_check' : 'archive',
  //     this.Names.length > 0 ? 'Export Selected Processes' : 'Export Processes', null, null, {Names});
  //   dialog.afterClosed().subscribe(() => {
  //     if (dialog.componentInstance.Submit) {
  //       let OnlyDefault = dialog.componentInstance.ExportProcesses.get('OnlyDefault').value;
  //       let LastModifyTimeStamp = dialog.componentInstance.ExportProcesses.get('LastModifyTimeStamp').value;
  //       this.wfm.CreateRelease(LastModifyTimeStamp, OnlyDefault, Names ? Names : []);
  //     }
  //   });
  // }
  // uploadFile() {
  //   document.getElementById('upload-file').click();
  // }
  // importProcesses(event) {
  //   this.wfm.ImportProcesses(event).then(() => {
  //     this.getProcesses(true);
  //   });
  // }

  createRelease(Names?: string[]) {
    this.wfm.GetReleases().then(Releases => {
      Releases.sort((a, b) => {
        if (a.ReleaseName < b.ReleaseName) {
          return 1;
        } else {
          return -1;
        }
      });
      const dialog = this.app.dialogue('WfmRelease', 'new_releases',
        'Releases',
        null, null, {Names});
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Releases = Releases;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          let IsPath = dialog.componentInstance.WfmRelease.get('IsPath').value;
          let ReleaseVersion = Number(dialog.componentInstance.WfmRelease.get('ReleaseVersion').value);
          this.wfm.CreateRelease(ReleaseVersion, IsPath, Names ? Names : []);
        }
      });
    });
  }

  dataUpdate() {
    this.wfm.PROCESSES_DATA.sort((a, b) => {
      if (a.Name > b.Name) {
        return -1;
      }
      if (a.Name < b.Name) {
        return 1;
      }
    });
    this.wfm.PROCESSES_DATA.forEach(process => {
      process.Versions.sort((a, b) => {
        if (a.Version > b.Version) {
          return -1;
        }
        if (a.Version < b.Version) {
          return 1;
        }
      });
    });
    this.wfm.updateProcessTree(this.wfm.PROCESSES_DATA).then(resolve => {
      this.treeSource.data = resolve;
      this.treeControl.dataNodes = resolve;
    });
    this.dataSource = new MatTableDataSource<Process>(this.wfm.PROCESSES_DATA);
  }
}
