import {Component, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, Scheduled} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-scheduler',
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.scss']
})
export class SchedulerComponent implements OnInit {
  SCHEDULER_DATA: Scheduled[] = [];
  schedulerColumns = ['Group', 'JobName', 'JobAction', 'TriggerName', 'PrevRun', 'NextRun', 'TTL', 'JobContext', 'Action'];
  SchedulerSource = new MatTableDataSource<Scheduled>(this.SCHEDULER_DATA);
  message: string;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'scheduler';
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.app.navigate('home/system/scheduler');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getInfo();
        clearInterval(interval);
      }
    }, 100);
  }

  getInfo() {
    this.message = 'Getting Info...';
    this.admin.getSchedulerInformation().then(result => {
      result.forEach(item => {
        item.TTL = this.msToTime(new Date(item.NextRun).getTime() - new Date().getTime());
        setInterval(() => {
          if (new Date(item.NextRun) > new Date()) {
            item.TTL = this.msToTime(new Date(item.NextRun).getTime() - new Date().getTime());
          } else {
            const ttl = new Date(item.NextRun).getTime() - new Date(item.PrevRun).getTime();
            item.PrevRun = item.NextRun;
            item.NextRun = new Date(new Date(item.NextRun).getTime() + ttl).toJSON();
            item.PrevRunView = new Date(item.PrevRun).toLocaleString();
            item.NextRunView = new Date(item.NextRun).toLocaleString();
          }
        }, 1000);
        item.PrevRunView = new Date(item.PrevRun).toLocaleString();
        item.NextRunView = new Date(item.NextRun).toLocaleString();
      });
      this.SCHEDULER_DATA = result;
      this.SchedulerSource = new MatTableDataSource<Scheduled>(this.SCHEDULER_DATA);
      this.message = null;
    });
  }

  msToTime(s) {
    let ms = s % 1000;
    s = (s - ms) / 1000;
    let sec = s % 60;
    s = (s - sec) / 60;
    let min = s % 60;
    let hrs = (s - min) / 60;
    return (hrs < 10 ? '0' + hrs : hrs) + ':' + (min < 10 ? '0' + min : min) + ':' + (sec < 10 ? '0' + sec : sec);
  }

  addJob() {
    const dialog = this.app.dialogue('Scheduler', 'add_circle',
      'Create Scheduled', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {

    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const JobName = dialog.componentInstance.Scheduler.get('JobName').value;
        const ProcessName = dialog.componentInstance.Scheduler.get('ProcessName').value;
        const CommandName = dialog.componentInstance.Scheduler.get('CommandName').value;
        const CronTrigger = dialog.componentInstance.Scheduler.get('CronTrigger').value;
        const StartDate = dialog.componentInstance.Scheduler.get('StartDate').value;
        const EndDate = dialog.componentInstance.Scheduler.get('EndDate').value;
        const JobData = dialog.componentInstance.AdditionalData;
        this.admin.addSchedulerJob(JobName, ProcessName, CommandName, JobData, CronTrigger, StartDate, EndDate).then(result => {
          console.log(result);
          this.message = null;
        }).catch(() => {});
      }
    });
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: Scheduled, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any> Object).values(data);

        filterArray.forEach(filter => {
          const customFilter = [];
          columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
          matchFilter.push(customFilter.some(Boolean)); // OR
        });

        return matchFilter.every(Boolean); // AND
      };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }
}
