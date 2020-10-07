import {Component, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService, WfmProcess, WfmProcessVersion} from '../../../_services/adminArea/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatAccordion} from '@angular/material/expansion';
import {AppService} from '../../../_services/app/app.service';

@Component({
  selector: 'app-wfm',
  templateUrl: './wfm.component.html',
  styleUrls: ['./wfm.component.scss'],
})
export class WfmComponent implements OnInit {
  ELEMENT_DATA: WfmProcess[] = [];
  dataSource = new MatTableDataSource<WfmProcess>(this.ELEMENT_DATA);
  @ViewChild(MatAccordion) accordion: MatAccordion;

  message: string;

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActiveItem = 'wfm';
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.adminArea.linesUpdate();
      });
    }
  }

  ngOnInit(): void {
    this.app.navigate('home/wfm');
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
      this.ELEMENT_DATA = result;
      this.dataSource = new MatTableDataSource<WfmProcess>(this.ELEMENT_DATA);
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
      this.app.navigate('/home/wfm/configure', id);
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
}
