import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {WfmService} from '../../../../../_services/wfm/wfm.service';

@Component({
  selector: 'app-process',
  templateUrl: './process.component.html',
  styleUrls: ['./process.component.scss']
})
export class ProcessComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;

  constructor(public app: AppService, public wfm: WfmService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.wfm.linesUpdate();
      });
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    if (this.wfm.Process) {
      this.wfm.Process['Saved'] = true;
      const offsetX = document.getElementById('boundary').offsetWidth - 220;
      Object.keys(this.wfm.Process.ProcessConfig.Stages).forEach(key => {
        if (this.wfm.Process.ProcessConfig.Stages[key].WebData.Position.x > offsetX) {
          this.wfm.Process.ProcessConfig.Stages[key].WebData.Position.x = offsetX;
        }
      });
      this.wfm.lineCreate();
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
        this.wfm.Process['Saved'] = false;
      }
    });
  }

  removeVersion() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Version "' + this.wfm.Process.Version + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.removeProcessVersion(this.wfm.Process.Name, this.wfm.Process.Version).then(resolve => {
          if (resolve === 'Success') {
            this.wfm.Process.Versions.forEach((item, i) => {
              if (item.Version === this.wfm.Process.Version) {
                this.wfm.Process.Versions.splice(i, 1);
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
    if (!this.wfm.Process['Saved'] && !this.wfm.Process.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.app.navigate('/home/wfm/configurator/');
          this.wfm.Process = null;
        }
      });
    } else {
      this.app.navigate('/home/wfm/configurator/');
      this.wfm.Process = null;
    }
  }

  ngOnDestroy() {
    this.wfm.ProcessConfigure = null;
    this.wfm.Process = null;
    this.wfm.lineRemove();
  }
}
