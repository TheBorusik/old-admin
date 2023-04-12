import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {map, startWith} from 'rxjs/operators';
import {Observable} from 'rxjs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SelectionModel} from '@angular/cdk/collections';
import {MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {Process, ProcessTypes, ProcessVersion, StageData, WfmService} from '../../../../_services/wfm/wfm.service';

@Component({
  selector: 'app-configurator',
  templateUrl: './configurator.component.html',
  styleUrls: ['./configurator.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ConfiguratorComponent implements OnInit {
  objectKeys = Object.keys;
  displayedColumns = ['select', 'Action'];
  dataSource = new MatTableDataSource<Process>(this.wfm.PROCESSES_DATA);
  filteredProcessName: Observable<Process[]>;
  expandedElement: Process | null;
  paginator: MatPaginator;
  paginatorPageIndex = 0;
  pageSize: number;
  search: FormGroup;
  message: string;
  PreviewProcesses = new Array<Process>();
  selection = new SelectionModel<Process>(true, []);
  Names: string[] = [];
  manualVersionControl: boolean;
  viewDisableVersion: boolean;
  showEditOnly: boolean;
  showUnrealised: boolean;
  @ViewChild(MatAutocompleteTrigger, {static: false}) autocompleteTrigger: MatAutocompleteTrigger;

  constructor(public app: AppService, public wfm: WfmService, private formBuilder: FormBuilder) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'configurator';
    this.app.getStorage('ConfiguratorPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('ConfiguratorPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
    this.search = this.formBuilder.group({
      ProcessName: [this.wfm.SearchValue],
      DataFilter: []
    });
    if (!this.wfm.ProcessConfigureName) {
      this.app.navigate('home/wfm/configurator');
    }
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProcesses(!this.wfm.PROCESSES_DATA);
        clearInterval(interval);
      }
    }, 100);
  }

  getProcesses = (update: boolean, dataFilter?: string) => {
    if (update) {
      this.message = 'Getting Processes...';
      this.wfm.getWfmProcesses(dataFilter).then((result: Process[]) => {
        this.wfm.PROCESSES_DATA = result;
        this.Names = new Array<string>();
        this.message = null;
        this.wfm.ProcessUpdated = new Date().toLocaleString('RU');
        this.wfm.PROCESSES_DATA.sort((a, b) => {
          if (a.Name > b.Name) {
            return 1;
          }
          if (a.Name < b.Name) {
            return -1;
          }
        });
        this.wfm.PROCESSES_DATA.forEach(process => {
          process.Versions.sort((a, b) => Number(b.Version) - Number(a.Version));
          process.isEnabled = !!process.Versions.find(el => el.Enable === true);
          process.isDisabled = !!process.Versions.find(el => el.Enable === false);
          process.Edited = !!process.Versions.find(el => el.Locked === false);
          process.Type = process.Type ? process.Type : ProcessTypes.other;
          process.ModifyTimeStamp = process.ModifyTimeStamp ? new Date(process.ModifyTimeStamp).toLocaleString('RU') : null;
        });
        this.dataSource = new MatTableDataSource<Process>(this.wfm.PROCESSES_DATA);
        this.dataUpdate();
      }).catch(reject => {
        this.message = 'Error: ' + reject;
      });
    } else {
      this.dataUpdate();
    }
  };

  dataUpdate = () => {
    this.filteredProcessName = this.search.get('ProcessName').valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value.Name),
        map(name => name ? this._ProcessName(name) : this.wfm.PROCESSES_DATA.slice())
      );
    this.applyFilter();
    this.app.getStorage('ConfiguratorPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    setTimeout(() => {
      if (this.paginator) {
        this.paginator.pageIndex = this.paginatorPageIndex;
        this.dataSource.paginator = this.paginator;
      }
    });
  };

  applyFilter() {
    this.dataSource.data = this.wfm.PROCESSES_DATA;
    this.wfm.SearchValue = this.search.get('ProcessName').value;
    if (this.showEditOnly) {
      this.dataSource.data = this.dataSource.data.filter(process => process.Edited === true);
    }
    if (this.showUnrealised) {
      this.dataSource.data = this.dataSource.data.filter(process => process.EnableRelease === false);
    }
    if (this.wfm.SearchValue) {
      this.dataSource.filter = this.wfm.SearchValue.trim().toLowerCase();
    } else {
      this.dataSource.filter = '';
    }
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  };

  subProcessConfigure = Stage => {
    if (!this.wfm.ProcessConfigure.Locked) {
      this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
        if (hasChanges) {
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
      });
    } else {
      this.goConfigure(Stage);
    }


    // if (!this.wfm.ProcessConfigure.Saved && !this.wfm.ProcessConfigure.Locked) {
    //   const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
    //     'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //   dialog.afterClosed().subscribe(() => {
    //     if (dialog.componentInstance.Submit) {
    //       this.goConfigure(Stage);
    //     }
    //   });
    // } else {
    //   this.goConfigure(Stage);
    // }
  };

  goConfigure = (Stage: StageData) => {
    this.PreviewProcesses.push(this.wfm.ProcessConfigure);
    this.wfm.PreviewProcess = this.wfm.ProcessConfigure;
    this.wfm.PROCESSES_DATA.forEach(process => {
      if (process.Name === Stage.ProcessName) {
        process.Versions.forEach(version => {
          if (this.wfm.ProcessConfigure.Name !== Stage.ProcessName) {
            if (version.Version && version.Version === process.DefaultVersion) {
              this.wfm.lineRemove();
              this.wfm.getProcessConfiguration(process, process.DefaultVersion).then(result => {
                this.wfm.Stage = null;
                const id = result.Name.replace(/\s/g, '') + '-' + process.DefaultVersion;
                this.wfm.ProcessConfigureName = result.Name + ' - ' + process.DefaultVersion;
                this.app.navigate('/home/wfm/configurator', id);
                this.wfm.ProcessConfigure.Saved = true;
                setTimeout(() => {
                  this.wfm.lineCreate();
                  if (this.wfm.ProcessList && this.wfm.ProcessConfigure.ProcessConfig.StartupStageName) {
                    this.wfm.editStage(this.wfm.ProcessConfigure.ProcessConfig.StartupStageName);
                  }
                }, 100);
              });
            }
          } else {
            this.app.say('accent', 'We are already in this process');
          }
        });
      }
    });
  };

  getProcessConfiguration = (process: Process, version: ProcessVersion) => {
    this.wfm.getProcessConfiguration(process, version.Version).then(result => {
      const id = result.Name.replace(/\s/g, '') + '-' + version.Version;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + version.Version;
      this.app.navigate('/home/wfm/configurator', id);
    });
  };

  createProcess = (description?: string) => {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create New Process', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Description: [description, Validators.required],
      Type: [ProcessTypes.other, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: [ProcessTypes.api, ProcessTypes.lk, ProcessTypes.admin, ProcessTypes.other]
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
      ]];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Name = dialog.componentInstance.FormGroup.get('Name').value.replaceAll(' ', '');
        const Description = dialog.componentInstance.FormGroup.get('Description').value;
        const Type = dialog.componentInstance.FormGroup.get('Type').value;
        let canCreate = true;
        this.wfm.PROCESSES_DATA.forEach(item => {
          if (item.Name === Name) {
            canCreate = false;
          }
        });
        if (canCreate) {
          this.wfm.createProcess(Name, Description, Type).then(() => {
            const newProcess = {
              Name,
              Description,
              Type,
              Versions: new Array<ProcessVersion>()
            } as Process;
            this.wfm.createProcessVersion(newProcess.Name, '1').then(newVersion => {
              newProcess.Versions.push(newVersion);
              newProcess.Edited = true;
              newProcess.isDisabled = false;
              newProcess.isEnabled = true;
              this.wfm.PROCESSES_DATA.push(newProcess);
              this.wfm.PROCESSES_DATA.sort((a, b) => {
                if (a.Name > b.Name) {
                  return 1;
                }
                if (a.Name < b.Name) {
                  return -1;
                }
              });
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
                newVersion.ProcessConfig = process.ProcessConfig;
                newVersion.LastModifyTimeStamp = newVersion.ModifyTimeStamp;
                this.wfm.storeProcessVersion(newVersion as unknown as Process).then().catch();
              });
              this.search.get('ProcessName').setValue(newProcess.Name);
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
  };

  createProcessVersion = (process: Process) => {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add New Version', 'New version');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const version = dialog.componentInstance.InputRequest;
        let canCreate = true;
        process.Versions.forEach(item => {
          if (item.Version === version) {
            canCreate = false;
          }
        });
        if (canCreate) {
          const newProcess = process;
          newProcess.Version = version;
          newProcess.Locked = false;
          newProcess.Enable = true;
          this.wfm.createProcessVersion(process.Name, version).then(resolve => {
            process.Versions.push(resolve);
            process.Versions.sort((a, b) => {
              if (a.Version > b.Version) {
                return -1;
              }
              if (a.Version < b.Version) {
                return 1;
              }
            });
            process.isEnabled = !!process.Versions.find(el => el.Enable === true);
            process.isDisabled = !!process.Versions.find(el => el.Enable === false);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
          });
        } else {
          this.createProcessVersion(process);
          this.app.say('warn', 'Version "' + version + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  };

  lockUnlockProcessVersion = (process: Process, version: ProcessVersion) => {
    if (version.Locked) {
      this.wfm.unlockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = false;
          process.Edited = !!process.Versions.find(el => el.Locked === false);
        }
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    } else {
      this.wfm.lockProcess(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          version.Locked = true;
          process.Edited = !!process.Versions.find(el => el.Locked === false);
        }
      });
    }
  };

  enableDisableProcessVersion = (process: Process, version: ProcessVersion, isEnable: boolean) => {
    const Enable = !isEnable;
    this.wfm.enableProcess(process.Name, version.Version, Enable).then(result => {
      if (result === 'Success') {
        version.Enable = Enable;
        process.isEnabled = !!process.Versions.find(el => el.Enable === true);
        process.isDisabled = !!process.Versions.find(el => el.Enable === false);
      }
    });
  };

  enableReleaseProcess = (process: Process) => {
    this.wfm.enableReleaseProcess(process.Name, !process.EnableRelease).then(result => {
      process.EnableRelease = result.Enable;
    });
  };

  setDefaultProcessVersion = (process: Process, version: ProcessVersion) => {
    if (version.IsDefault) {
      return;
    } else {
      this.wfm.setProcessDefaultVersion(process.Name, version.Version).then(result => {
        if (result === 'Success') {
          process.Versions.forEach(item => {
            item.IsDefault = false;
          });
          version.IsDefault = true;
          process.DefaultVersion = version.Version;
        }
      });
    }
  };

  removeProcess = (processName: string) => {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Process "' + processName + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.removeProcess(processName).then(resolve => {
          if (resolve === 'Success') {
            this.wfm.PROCESSES_DATA.forEach((item, i) => {
              if (item.Name === processName) {
                if (this.selection.isSelected(item)) {
                  this.selection.toggle(item);
                }
                this.wfm.PROCESSES_DATA.splice(i, 1);
                this.selectProcess();
              }
            });
            this.dataUpdate();
          }
        }).catch(() => {
        });
      }
    });
  };

  isAllSelected = () => {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.filteredData.length;
    return numSelected === numRows;
  };

  masterToggle = () => {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource.filteredData);
  };

  selectProcess = () => {
    this.Names = [];
    this.selection.selected.forEach(item => {
      this.Names.push(item.Name);
    });
  };

  createRelease = (Names?: string[]) => {
    this.wfm.GetReleases().then(Releases => {
      Releases.sort(((a, b) => Number(b.ReleaseName.slice(2)) - Number(a.ReleaseName.slice(2))));
      const dialog = this.app.dialogue('WfmRelease', 'new_releases',
        'Releases',
        null, null, {width: '40%', Names});
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Releases = Releases;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const IsPath = dialog.componentInstance.WfmRelease.get('IsPath').value;
          const ReleaseVersion = Number(dialog.componentInstance.WfmRelease.get('ReleaseVersion').value);
          this.wfm.CreateRelease(ReleaseVersion, IsPath, Names ? Names : []);
        }
      });
    });
  };

  view = (process: Process) => {
    this.paginatorPageIndex = this.paginator.pageIndex;
    this.getProcessConfiguration(process, process.Versions.find(el => el.IsDefault === true));
  };

  new = (process: Process) => {
    this.wfm.getProcessConfiguration(process, process.DefaultVersion).then(ClonedVersion => {
      const newVersion = process.Versions.filter(item=> (typeof +item.Version === 'number' && !isNaN(+item.Version))
      ).sort((a, b) => ( +b.Version - +a.Version))[0].Version;
      this.wfm.createProcessVersion(process.Name, (+newVersion + 1).toString()).then(NewVersion => {
        process.Versions.unshift(NewVersion);
        process.Versions.sort((a, b) => Number(b.Version) - Number(a.Version));
        NewVersion.ProcessConfig = ClonedVersion.ProcessConfig;
        this.wfm.storeProcessVersion(NewVersion as unknown as Process).then(() => {
          this.app.say();
        }).catch();
        process.isEnabled = true;
        process.Edited = true;
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
      });
    });
  };

  confirm = (process: Process) => {
    // блокируем ручное управление версиями
    this.manualVersionControl = false;
    // находим все заблокированные версии
    const lockedVersions = process.Versions.filter(el => el.Locked === true);
    lockedVersions.forEach(item => {
      // если включена - выключаем
      if (item.Enable) {
        this.enableDisableProcessVersion(process, item, true);
      }
    });
    // находим новую версию по умолчанию
    const newDefaultVersion = process.Versions.find(el => el.Locked === false);
    // если выключена - включаем
    if (!newDefaultVersion.Enable) {
      this.enableDisableProcessVersion(process, newDefaultVersion, false);
    }
    // если не заблокирована - блокируем версию по умолчанию
    if (!newDefaultVersion.Locked) {
      this.lockUnlockProcessVersion(process, newDefaultVersion);
    }
    // устанавливаем версию по умолчанию
    this.setDefaultProcessVersion(process, newDefaultVersion);
    process.DefaultVersion = newDefaultVersion.Version;
    setTimeout(() => {
      // находим все не заблокированные версии
      const unlockedVersions = process.Versions.filter(el => el.Locked === false);
      unlockedVersions.forEach(item => {
        // блокируем
        this.lockUnlockProcessVersion(process, item);
        // если включена - выключаем
        if (item.Enable) {
          this.enableDisableProcessVersion(process, item, true);
        }
      });
      // скрываем все выключенные версии
      this.viewDisableVersion = false;
      // завершаем редактирование процесса
      process.Edited = false;
    }, 500);
  };

  edit = (process: Process) => {
    this.paginatorPageIndex = this.paginator.pageIndex;
    this.getProcessConfiguration(process, process.Versions.find(el => el.Locked === false));
  };

  private _ProcessName(value): Process[] {
    const filterValue = value.toLowerCase();
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().includes(filterValue));
  }
}
