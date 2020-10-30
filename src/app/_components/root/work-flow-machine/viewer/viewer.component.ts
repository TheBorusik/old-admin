import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {ViewProcess, WfmService} from '../../../../_services/wfm/wfm.service';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-viewer',
  templateUrl: './viewer.component.html',
  styleUrls: ['./viewer.component.scss']
})
export class ViewerComponent implements OnInit, AfterViewInit {
  selectTab: number;
  manualDataSource = new MatTableDataSource<ViewProcess>(this.wfm.MANUAL_PROCESS_DATA);
  idleDataSource = new MatTableDataSource<ViewProcess>(this.wfm.IDLE_PROCESS_DATA);
  corruptedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.CORRUPTED_PROCESS_DATA);
  completedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.COMPLETED_PROCESS_DATA);

  displayedColumns: string[] = [
    'ProcessId', 'Name',
    'Version', 'Priority',
    'StatusTimeStamp', 'Status'
  ];

  corruptedColumns: string[] = [
    'ProcessId', 'Cause',
    'TimeStamp'
  ];

  @ViewChild('manualSort', {static: false}) manualSort: MatSort;
  @ViewChild('idleSort', {static: false}) idleSort: MatSort;
  @ViewChild('corruptedSort', {static: false}) corruptedSort: MatSort;
  @ViewChild('completedSort', {static: false}) completedSort: MatSort;

  message: string;

  constructor(public app: AppService, public wfm: WfmService) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'viewer';
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    if (!this.wfm.ProcessViewName) {
      this.app.navigate('home/wfm/viewer');
    }
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProcesses('Manual', false, 10);
        this.getProcesses('Idle', false, 10);
        this.getProcesses('Corrupted', false, 10);
        this.getProcesses('Completed', false, 10);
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
        case 'Idle': {
          if (this.wfm.IDLE_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.IDLE_PROCESS_DATA[this.wfm.IDLE_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
        case 'Corrupted': {
          if (this.wfm.CORRUPTED_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.CORRUPTED_PROCESS_DATA[this.wfm.CORRUPTED_PROCESS_DATA.length - 1].TimeStamp;
            console.log(this.wfm.CORRUPTED_PROCESS_DATA);
          }
          break;
        }
        case 'Completed': {
          if (this.wfm.COMPLETED_PROCESS_DATA.length > 0) {
            StartProcessId = this.wfm.COMPLETED_PROCESS_DATA[this.wfm.COMPLETED_PROCESS_DATA.length - 1].ProcessId;
          }
          break;
        }
      }
    }
    this.message = 'Getting Data...';
    this.wfm.GetViewProcesses(Type, StartProcessId, Count).then(result => {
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
            console.log(this.manualSort);
            this.manualDataSource.sort = this.manualSort;
            this.message = null;
            break;
          }
          case 'Idle': {
            if (More) {
              this.wfm.IDLE_PROCESS_DATA = this.wfm.IDLE_PROCESS_DATA.concat(result);
            } else {
              this.wfm.IDLE_PROCESS_DATA = result;
            }
            this.idleDataSource = new MatTableDataSource<ViewProcess>(this.wfm.IDLE_PROCESS_DATA);
            this.idleDataSource.sort = this.idleSort;
            this.message = null;
            break;
          }
          case 'Corrupted': {
            if (More) {
              this.wfm.CORRUPTED_PROCESS_DATA = this.wfm.CORRUPTED_PROCESS_DATA.concat(result);
            } else {
              this.wfm.CORRUPTED_PROCESS_DATA = result;
            }
            this.corruptedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.CORRUPTED_PROCESS_DATA);
            this.corruptedDataSource.sort = this.corruptedSort;
            this.message = null;
            break;
          }
          case 'Completed': {
            if (More) {
              this.wfm.COMPLETED_PROCESS_DATA = this.wfm.COMPLETED_PROCESS_DATA.concat(result);
            } else {
              this.wfm.COMPLETED_PROCESS_DATA = result;
            }
            this.completedDataSource = new MatTableDataSource<ViewProcess>(this.wfm.COMPLETED_PROCESS_DATA);
            this.completedDataSource.sort = this.completedSort;
            this.message = null;
            break;
          }
        }
      }
    }).catch(() => {
      this.message = null;
    });
  }

  showProcessDetail(type: string, id: number, timeStamp?: string) {
    this.wfm.GetProcessDetail(type, id, timeStamp).then(result => {
      if (!this.wfm.ProcessViewName) {
        this.wfm.ProcessViewName = result.ProcessName + ' - ' + result.ProcessId;
        this.wfm.ProcessView = result;
        this.wfm.ProcessView.TimeStamp = timeStamp;
        this.wfm.ProcessType = type;
        this.app.navigate('/home/wfm/viewer', id);
      }
    });
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'Manual': {
        this.manualDataSource.filter = filterValue.trim().toLowerCase();
        if (this.manualDataSource.paginator) {
          this.manualDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Idle': {
        this.idleDataSource.filter = filterValue.trim().toLowerCase();
        if (this.idleDataSource.paginator) {
          this.idleDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Corrupted': {
        this.corruptedDataSource.filter = filterValue.trim().toLowerCase();
        if (this.corruptedDataSource.paginator) {
          this.corruptedDataSource.paginator.firstPage();
        }
        break;
      }
      case 'Completed': {
        this.completedDataSource.filter = filterValue.trim().toLowerCase();
        if (this.completedDataSource.paginator) {
          this.completedDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }
}
