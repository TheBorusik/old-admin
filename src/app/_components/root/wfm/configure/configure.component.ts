import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../_services/adminArea/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-configure',
  templateUrl: './configure.component.html',
  styleUrls: ['./configure.component.scss']
})

export class ConfigureComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    if (this.adminArea.wfmProcess) {
      const offsetX = document.getElementById('boundary').offsetWidth - 220;
      Object.keys(this.adminArea.wfmProcess.ProcessConfig.Stages).forEach(key => {
        if (this.adminArea.wfmProcess.ProcessConfig.Stages[key].WebData.Position.x > offsetX) {
          this.adminArea.wfmProcess.ProcessConfig.Stages[key].WebData.Position.x = offsetX;
        }
      });
      this.adminArea.lineCreate();
    }
  }

  uploadFile() {
    document.getElementById('upload-file').click();
  }

  removeStage(stage: string) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever', 'Delete Stage "' + stage +'" ?');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.deleteStage(stage);
      }
    });
  }

  removeVersion() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever', 'Delete Version "' + this.adminArea.wfmProcess.Version + '" ?');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.removeProcessVersion(this.adminArea.wfmProcess.Name, this.adminArea.wfmProcess.Version).then(resolve => {
          if (resolve === 'Success') {
            this.adminArea.wfmProcess.Versions.forEach((item, i) => {
              if (item.Version === this.adminArea.wfmProcess.Version) {
                this.adminArea.wfmProcess.Versions.splice(i, 1);
              }
            });
            this.app.navigate('/home/wfm/');
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
        });
      }
    });
  }

  ngOnDestroy() {
    this.adminArea.wfmProcessConfigure = null;
    this.adminArea.lineRemove();
  }
}
