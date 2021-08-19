import {Component, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, Scheduled} from '../../../../_services/admin-area/admin-area.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-scheduler',
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class SchedulerComponent implements OnInit {

  schedulerColumns = ['Group', 'JobName', 'JobAction', 'TriggerName', 'PrevRun', 'NextRun', 'TTL', 'JobContext', 'Action'];
  SchedulerSource = new MatTableDataSource<Scheduled>();
  expandedSchedule: Scheduled | null;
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
      this.SchedulerSource = new MatTableDataSource<Scheduled>(result);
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

  expandSchedule(scheduled: Scheduled | null) {
    this.expandedSchedule = scheduled;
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
