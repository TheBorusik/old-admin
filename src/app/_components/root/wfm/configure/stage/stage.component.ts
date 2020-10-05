import {Component, OnDestroy, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../../_services/adminArea/admin-area.service';
import {AppService} from '../../../../../_services/app/app.service';

@Component({
  selector: 'app-stage',
  templateUrl: './stage.component.html',
  styleUrls: ['./stage.component.scss']
})
export class StageComponent implements OnInit, OnDestroy {

  constructor(public app: AppService, public adminArea: AdminAreaService) {
  }

  ngOnInit(): void {
    if(!this.adminArea.wfmStageConfigure) {
      this.goProcess();
    } else {
      this.adminArea.lineRemove();
    }
  }

  goProcess() {
    this.adminArea.wfmStageConfigure = null;
    if (this.adminArea.wfmProcessConfigure) {
      this.app.navigate('/home/wfm/configure/' + this.adminArea.wfmProcessConfigure.replace(/\s/g, ''));
      this.adminArea.getStageReturns();
      setTimeout(() => {
        this.adminArea.lineCreate();
      }, 100);
    } else {
      this.app.navigate('/home/wfm/');
    }
  }

  ngOnDestroy() {
    this.goProcess();
  }
}
