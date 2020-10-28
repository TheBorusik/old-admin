import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ViewProcess, WfmService} from '../../../../_services/wfm/wfm.service';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-viewer',
  templateUrl: './viewer.component.html',
  styleUrls: ['./viewer.component.scss']
})
export class ViewerComponent implements OnInit {
  manualDataSource = new MatTableDataSource<ViewProcess>([]);
  corruptedDataSource = new MatTableDataSource<{}>([]);

  displayedColumns: string[] = [
    'ProcessId', 'Name',
    'Version', 'Priority',
    'StatusTimeStamp', 'Status'
  ];

  @ViewChild('manualSort', {static: true}) manualSort: MatSort;
  @ViewChild('corruptedSort', {static: true}) corruptedSort: MatSort;

  message: string;

  constructor(public app: AppService, public wfm: WfmService) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'viewer';
  }

  ngOnInit(): void {
    this.app.navigate('home/wfm/viewer');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProcesses('Manual', false, 10);
        clearInterval(interval);
      }
    }, 100);
  }

  getProcesses(Type: string, More: boolean, Count: number) {
    let StartProcessId = null;
    if (More) {
      switch (Type) {
        case 'Manual': {
          if (this.wfm.MANUAL_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.MANUAL_PROCESS_DATA[this.wfm.MANUAL_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
      }
    }
    this.message = 'Getting Data...';
    this.wfm.getManualProcesses(StartProcessId, Count).then(result => {
      if (result.length <= 0) {
        this.app.say('primary', 'No more entries');
        this.message = null;
      } else {
        switch (Type) {
          case 'Manual': {
            if (More) {
              this.wfm.MANUAL_PROCESS_DATA = this.wfm.MANUAL_PROCESS_DATA.concat(result);
            } else {
              this.wfm.MANUAL_PROCESS_DATA = result;
            }
            this.manualDataSource = new MatTableDataSource<ViewProcess>(this.wfm.MANUAL_PROCESS_DATA);
            this.manualDataSource.sort = this.manualSort;
            this.message = null;
            break;
          }
        }
      }
    }).catch(reject => {
      this.message = 'Error: ' + reject;
    });
  }

  showProcess(id: number) {
    this.wfm.GetManualDetail(id).then(result => {
      console.log(result);
      this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
      this.wfm.ProcessView = result;
      this.app.navigate('/home/wfm/viewer', id);
    });
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'corrupted': {
        this.corruptedDataSource.filter = filterValue.trim().toLowerCase();
        if (this.corruptedDataSource.paginator) {
          this.corruptedDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }
}
