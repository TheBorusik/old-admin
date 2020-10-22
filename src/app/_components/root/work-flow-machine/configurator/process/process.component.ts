import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../../_services/adminArea/admin-area.service';

@Component({
  selector: 'app-process',
  templateUrl: './process.component.html',
  styleUrls: ['./process.component.scss']
})
export class ProcessComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.adminArea.linesUpdate();
      });
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    if (this.adminArea.wfmProcess) {
      this.adminArea.wfmProcess['Saved'] = true;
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
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Stage "' + stage + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.deleteStage(stage);
        this.adminArea.wfmProcess['Saved'] = false;
      }
    });
  }

  removeVersion() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Version "' + this.adminArea.wfmProcess.Version + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.removeProcessVersion(this.adminArea.wfmProcess.Name, this.adminArea.wfmProcess.Version).then(resolve => {
          if (resolve === 'Success') {
            this.adminArea.wfmProcess.Versions.forEach((item, i) => {
              if (item.Version === this.adminArea.wfmProcess.Version) {
                this.adminArea.wfmProcess.Versions.splice(i, 1);
              }
            });
            this.app.navigate('/home/wfm/configurator/');
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 10, undefined, undefined, 'OK');
        });
      }
    });
  }

  goBack() {
    if (!this.adminArea.wfmProcess['Saved'] && !this.adminArea.wfmProcess.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.app.navigate('/home/wfm/configurator/');
          this.adminArea.wfmProcess = null;
        }
      });
    } else {
      this.app.navigate('/home/wfm/configurator/');
      this.adminArea.wfmProcess = null;
    }
  }

  ngOnDestroy() {
    this.adminArea.wfmProcessConfigure = null;
    this.adminArea.wfmProcess = null;
    this.adminArea.lineRemove();
  }
}
