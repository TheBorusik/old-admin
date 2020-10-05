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

  ngOnDestroy() {
    this.adminArea.wfmProcessConfigure = null;
    this.adminArea.lineRemove();
  }
}
