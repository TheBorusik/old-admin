import {AfterViewInit, Component, OnDestroy, ViewChild} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {WfmService} from '../../../../../_services/wfm/wfm.service';

@Component({
  selector: 'app-process',
  templateUrl: './process.component.html',
  styleUrls: ['./process.component.scss']
})

export class ProcessComponent implements AfterViewInit, OnDestroy {
  objectKeys = Object.keys;
  wrapper: any;

  @ViewChild('boundary', {static: false}) set Wrapper(wrapper: any) {
    this.wrapper = wrapper;
  }

  constructor(public app: AppService, public wfm: WfmService) {

  }

  ngAfterViewInit() {
    if (this.wrapper) {
      console.log(this.wrapper.nativeElement);
      this.wrapper.nativeElement.addEventListener('scroll', () => {
        this.wfm.linesUpdate();
      });
    }
    if (this.wfm.ProcessConfigure) {
      this.wfm.ProcessConfigure['Saved'] = true;
      // const offsetX = document.getElementById('boundary').offsetWidth - 220;
      // Object.keys(this.wfm.ProcessConfigure.ProcessConfig.Stages).forEach(key => {
      //   if (this.wfm.ProcessConfigure.ProcessConfig.Stages[key].WebData.Position.x > offsetX) {
      //     this.wfm.ProcessConfigure.ProcessConfig.Stages[key].WebData.Position.x = offsetX;
      //   }
      // });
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
        this.wfm.ProcessConfigure['Saved'] = false;
      }
    });
  }

  removeVersion() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Version "' + this.wfm.ProcessConfigure.Version + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.removeProcessVersion(this.wfm.ProcessConfigure.Name, this.wfm.ProcessConfigure.Version).then(resolve => {
          if (resolve === 'Success') {
            this.wfm.ProcessConfigure.Versions.forEach((item, i) => {
              if (item.Version === this.wfm.ProcessConfigure.Version) {
                this.wfm.ProcessConfigure.Versions.splice(i, 1);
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

  goConfigure() {
    if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.app.navigate('/home/wfm/configurator/');
          this.wfm.ProcessView = null;
          this.wfm.ProcessConfigure = null;
        }
      });
    } else {
      this.app.navigate('/home/wfm/configurator/');
      this.wfm.ProcessView = null;
      this.wfm.ProcessConfigure = null;
    }
  }

  goViewer() {
    this.wfm.GetProcessDetail(this.wfm.ProcessType, this.wfm.ProcessView.ProcessId, this.wfm.ProcessView.TimeStamp).then(result => {
      if (!this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
        const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
          'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
        dialog.afterClosed().subscribe(() => {
          if (dialog.componentInstance.Submit) {
            this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
            this.wfm.ProcessView = result;
            this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
          }
        });
      } else {
        this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
        this.wfm.ProcessView = result;
        this.app.navigate('/home/wfm/viewer', this.wfm.ProcessView.ProcessId);
      }
    });
  }

  ngOnDestroy() {
    this.wfm.ProcessConfigureName = null;
    this.wfm.ProcessConfigure = null;
    this.wfm.lineRemove();
  }
}
