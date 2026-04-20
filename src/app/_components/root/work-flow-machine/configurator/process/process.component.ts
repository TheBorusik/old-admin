import {AfterViewInit, Component, OnDestroy, ViewChild} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {ConfiguratorComponent} from '../configurator.component';
import {AdapterInfoService} from '../../../../../_services/adapter-info/adapter-info.service';
import {Process, WfmService} from '../../../../../_services/wfm/wfm.service';

@Component({
  selector: 'app-process',
  templateUrl: './process.component.html',
  styleUrls: ['./process.component.scss']
})

export class ProcessComponent implements AfterViewInit, OnDestroy {
  objectKeys = Object.keys;
  wrapper: any;
  scrollSub;
  keyListen;
  MultipleStartPosition;

  ProcessAutoSave: boolean;
  ProcessAutoSaveTTL;
  AutoSaveInterval;

  constructor(public app: AppService, public configurator: ConfiguratorComponent, public wfm: WfmService, private adapterInfo: AdapterInfoService) {
    this.keyListen = function (e) {
      if (e.ctrlKey && e.which === 83 || e.metaKey && e.which === 83) {
        e.preventDefault();
        if (wfm.ProcessConfigure) {

          wfm.upsertProcessAssembly("WEBDATA", wfm.ProcessConfigure.ProcessConfig.WebData.TypeName, wfm.ProcessConfigure.ProcessConfig.WebData)
            .then(result => {
              wfm.upsertProcessAssembly("PROCESS", wfm.ProcessConfigure.ProcessConfig.Name, wfm.ProcessConfigure.ProcessConfig)
                .then(result => {
                  wfm.ProcessConfigure['Saved'] = true;


                })
                .catch(error => {
                  app.say('warn', error);
                });
            })
            .catch(error => {
              app.say('warn', error);
            });

        } else {
          app.say('primary', 'No data to save');
        }
        return false;
      }
    };
    this.app.getStorage('ConfigureView').then(result => {
      this.wfm.ProcessList = result === 'true';
    });
    this.adapterInfo.GetAdaptersInfo();
  }

  copyToClipboard(value: string): void {
    navigator.clipboard.writeText(value).then(() => {
      this.app.say('primary', `Copied`, 100, null, null, 'OK');
    }, (_) => {
      this.app.say('warn', `Failed to copy to clipboard`, 100, null, null, 'OK');
    });
  }

  @ViewChild('boundary', {static: false}) set Wrapper(wrapper: any) {
    this.wrapper = wrapper;
    if (this.wrapper) {
      this.wrapper.nativeElement.addEventListener('scroll', () => {
        this.wfm.linesPositionUpdate();
      });
    }
  }


  commitToBranch() {
    const dialog = this.app.dialogue('Templates', 'not_started',
      `Commit process to branch + ${this.wfm.Branch.Name} ?`, null, null, {
        width: '30%',
        Theme: 'accent',
        Submit: 'Commit'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Message: ['WorkflowConfigurator']
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'textarea',
          label: 'Message',
          control: 'Message',
          rows: 8
        },
      ]
    ];

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Message = dialog.componentInstance.FormGroup.get('Message').value;
        this.wfm.commitProcessAssembly([this.wfm.Process.Name], Message)
          .then(_ => {
            this.wfm.ProcessConfigure.Saved = true;
          })
      }
    });
  }

  getStagePosition(stage: string) {
    return this.wfm.ProcessConfigure.ProcessConfig.WebData.Stages[stage].Position;
  }

  // multipleMove(type) {
  //   const element = document.getElementById('multiple-drag');
  //   const values = element.style.transform.split(/\w+\(|\);?/);
  //   if (!values[1] || !values[1].length) {
  //     return [];
  //   }
  //   const transform = values[1].split(/,\s?/g);
  //   if (!this.MultipleStartPosition) {
  //     this.MultipleStartPosition = {
  //       x: 0,
  //       y: 0
  //     };
  //   }
  //   if (type === 'start') {
  //     this.MultipleStartPosition = {
  //       x: Number(transform[0].replace('px', '')),
  //       y: Number(transform[1].replace('px', ''))
  //     };
  //   }
  //   if (type === 'move') {
  //   }
  //   if (type === 'end') {
  //     const Position = {
  //       x: Number(transform[0].replace('px', '')) - this.MultipleStartPosition.x,
  //       y: Number(transform[1].replace('px', '')) - this.MultipleStartPosition.y
  //     };
  //     console.log(transform);
  //     console.log(this.MultipleStartPosition);
  //     console.log(Position);
  //     Object.keys(this.wfm.ProcessConfigure.ProcessConfig.Stages).forEach(stage => {
  //       this.wfm.setStagePosition(stage, this.wfm.ProcessConfigure, Position);
  //     });
  //     this.MultipleStartPosition = {
  //       x: 0,
  //       y: 0
  //     };
  //   }
  // }

  ngAfterViewInit() {
    if (this.wfm.ProcessConfigure) {
      this.wfm.ProcessConfigure['Saved'] = true;
      this.wfm.lineCreate();
      document.addEventListener('keydown', this.keyListen);
    }
    if (this.wfm.ProcessList && this.wfm.ProcessConfigure.ProcessConfig.Startup) {
      this.wfm.editStage(this.wfm.ProcessConfigure.ProcessConfig.Startup);
    }
  }

  uploadFile() {
    document.getElementById('upload-file').click();
  }

  removeStage(stage: string) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Stage "' + stage + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.deleteStage(stage);
        this.wfm.ProcessConfigure['Saved'] = false;
      }
    });
  }

  // removeVersion() {
  //   const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
  //     'Delete Version "' + this.wfm.ProcessConfigure.Version + '" ?', null, null, {Submit: 'Delete'});
  //   dialog.afterClosed().subscribe(() => {
  //     if (dialog.componentInstance.Submit) {
  //       this.wfm.removeProcessVersion(this.wfm.ProcessConfigure.Name, this.wfm.ProcessConfigure.Version).then(resolve => {
  //         if (resolve === 'Success') {
  //           this.wfm.ProcessConfigure.Versions.forEach((item, i) => {
  //             if (item.Version === this.wfm.ProcessConfigure.Version) {
  //               this.wfm.ProcessConfigure.Versions.splice(i, 1);
  //             }
  //           });
  //           this.app.navigate('/home/wfm/configurator/');
  //         }
  //       }).catch(reject => {
  //         this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
  //       });
  //     }
  //   });
  // }

  goConfigure(noSearch?: boolean) {
    if (!this.wfm.ProcessConfigure.Locked) {
      this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
        if (hasChanges) {
          const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
            'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              this.app.navigate('/home/wfm/configurator/');
              this.wfm.ProcessView = null;
              this.configurator.dataUpdate();
            }
          });
        } else {
          this.app.navigate('/home/wfm/configurator/');
          this.wfm.ProcessView = null;
          this.configurator.dataUpdate();
        }
        if (!noSearch) {
          this.configurator.search.get('ProcessName').setValue(this.wfm.ProcessConfigure.Name);
        }
      });
    } else {
      this.app.navigate('/home/wfm/configurator/');
      this.wfm.ProcessView = null;
      this.configurator.dataUpdate();
      if (!noSearch) {
        this.configurator.search.get('ProcessName').setValue(this.wfm.ProcessConfigure.Name);
      }
    }

    // if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
    //   const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
    //     'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //   dialog.afterClosed().subscribe(() => {
    //     if (dialog.componentInstance.Submit) {
    //       this.app.navigate('/home/wfm/configurator/');
    //       this.wfm.ProcessView = null;
    //       this.configurator.dataUpdate();
    //     }
    //   });
    // } else {
    //   this.app.navigate('/home/wfm/configurator/');
    //   this.wfm.ProcessView = null;
    //   this.configurator.dataUpdate();
    // }
    // if (!noSearch) {
    //   this.configurator.search.get('ProcessName').setValue(this.wfm.ProcessConfigure.Name);
    // }
  }

  goPreview() {
    if (!this.wfm.ProcessConfigure.Locked) {
      this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
        if (hasChanges) {
          const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
            'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              this.goProcess();
            }
          });
        } else {
          this.goProcess();
        }
      });
    } else {
      this.goProcess();
    }

    // if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
    //   const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
    //     'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //   dialog.afterClosed().subscribe(() => {
    //     if (dialog.componentInstance.Submit) {
    //       this.goProcess();
    //     }
    //   });
    // } else {
    //   this.goProcess();
    // }
  }

  goProcess() {
    const previewProcess = this.configurator.PreviewProcesses[this.configurator.PreviewProcesses.length - 1];
    this.wfm.lineRemove();
    this.wfm.getProcessAssembly(previewProcess.Name)
      .then(assembly => {
        this.wfm.Stage = null;
        this.wfm.ProcessConfigureName = assembly.Name
        this.app.navigate('/home/wfm/configurator', assembly.Name);
        this.configurator.PreviewProcesses.splice(this.configurator.PreviewProcesses.length - 1, 1);
      })
      .catch(e => {
        this.wfm.loadProcessAssembly(previewProcess.ProcessConfig.TypeName).then(assembly => {
          this.wfm.Stage = null;
          this.wfm.ProcessConfigureName = assembly.Name
          this.app.navigate('/home/wfm/configurator', assembly.Name);
          this.configurator.PreviewProcesses.splice(this.configurator.PreviewProcesses.length - 1, 1);
        });
      })
      .finally(() => {
        // setTimeout(() => {
        //   this.wfm.lineCreate();
        //   if (this.wfm.ProcessList && this.wfm.ProcessConfigure.ProcessConfig.Startup) {
        //     this.wfm.editStage(this.wfm.ProcessConfigure.ProcessConfig.Startup);
        //   }
        // }, 100);
      })

    //
    // this.wfm.getProcessConfiguration(previewProcess, previewProcess.Version).then(result => {
    //   this.app.navigate('/home/wfm/configurator', id);
    //
    //   // this.wfm.PreviewProcess = this.configurator.PreviewProcesses[this.configurator.PreviewProcesses.length - 1];
    //   setTimeout(() => {
    //     this.wfm.lineCreate();
    //     if (this.wfm.ProcessList && this.wfm.ProcessConfigure.ProcessConfig.StartupStageName) {
    //       this.wfm.editStage(this.wfm.ProcessConfigure.ProcessConfig.StartupStageName);
    //     }
    //   }, 100);
    // });
  }

  goViewer() {

    this.wfm.GetProcessDetail(this.wfm.ProcessType, this.wfm.ProcessView.ProcessId, this.wfm.ProcessView.TimeStamp).then(result => {
      if (!this.wfm.ProcessConfigure.Locked) {
        this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
          if (hasChanges) {
            const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
              'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
            dialog.afterClosed().subscribe(() => {
              if (dialog.componentInstance.Submit) {
                this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
                this.wfm.ProcessView = result;
                this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
              }
            });
          } else {
            this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
            this.wfm.ProcessView = result;
            this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
          }
        });
      } else {
        this.wfm.ProcessViewName = result.Name + ' - ' + result.ProcessId;
        this.wfm.ProcessView = result;
        this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
      }
    });


    // this.wfm.GetProcessDetail(this.wfm.ProcessType, this.wfm.ProcessView.ProcessId, this.wfm.ProcessView.TimeStamp).then(result => {
    //   if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
    //     const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
    //       'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //     dialog.afterClosed().subscribe(() => {
    //       if (dialog.componentInstance.Submit) {
    //         this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
    //         this.wfm.ProcessView = result;
    //         this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
    //       }
    //     });
    //   } else {
    //     this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
    //     this.wfm.ProcessView = result;
    //     this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
    //   }
    // });
  }

  autoSave(autoSave?: boolean) {
    this.ProcessAutoSave = autoSave ? autoSave : !this.ProcessAutoSave;
    if (this.ProcessAutoSave) {
      this.ProcessAutoSaveTTL = 5;
      this.AutoSaveInterval = setInterval(() => {
        this.ProcessAutoSaveTTL--;
        if (this.ProcessAutoSaveTTL < 1) {
          this.ProcessAutoSaveTTL = '...'
          clearInterval(this.AutoSaveInterval);
          this.wfm.storeProcessVersion(this.wfm.ProcessConfigure, true)
            .then(() => {
              this.wfm.ProcessConfigure['Saved'] = true;
              this.autoSave(true);
            });
        }
      }, 1000);
    } else {
      this.ProcessAutoSaveTTL = null;
      clearInterval(this.AutoSaveInterval);
    }
  }

  ngOnDestroy() {
    clearInterval(this.AutoSaveInterval);
    this.wfm.ProcessConfigureName = null;
    this.wfm.ProcessConfigure = null;
    this.wfm.PreviewProcess = null;
    this.wfm.Stage = null;
    // this.wfm.ProcessView = null;
    // this.configurator.PreviewProcesses = new Array<Process>();
    this.wfm.lineRemove();
    document.removeEventListener('keydown', this.keyListen);
  }
}
