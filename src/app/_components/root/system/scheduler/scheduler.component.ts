import {Component, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, Scheduled} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {Validators} from '@angular/forms';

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
  ]
})
export class SchedulerComponent implements OnInit {
  SCHEDULER_DATA: Scheduled[] = [];
  schedulerColumns = ['Group', 'JobName', 'JobAction', 'TriggerName', 'PrevRun', 'NextRun', 'TTL', 'JobContext', 'Action'];
  SchedulerSource = new MatTableDataSource<Scheduled>(this.SCHEDULER_DATA);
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
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create Schedule', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Group: ['Processes', Validators.required],
      JobName: [null, Validators.required],
      JobAction: [null, Validators.required],
      CronTrigger: [null, Validators.required],
      StartDate: [new Date(), Validators.required],
      EndDate: [new Date(), Validators.required],
      JobData: ['{}', Validators.required],
    });
    dialog.componentInstance.FormFields = [
      {
        type: 'select',
        label: 'Group',
        control: 'Group',
        options: ['Processes', 'Commands']
      },
      {
        type: 'input',
        label: 'Job Name',
        control: 'JobName'
      },
      {
        type: 'input',
        label: 'Job Action',
        control: 'JobAction'
      },
      {
        type: 'input',
        label: 'Cron Trigger',
        control: 'CronTrigger'
      },
      {
        type: 'date',
        label: 'Start Date',
        control: 'StartDate'
      },
      {
        type: 'date',
        label: 'End Date',
        control: 'EndDate'
      },
      {
        type: 'monaco',
        label: 'Job Data:',
        control: 'JobData'
      }];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const JobName = dialog.componentInstance.FormGroup.get('JobName').value;
        const ProcessName = dialog.componentInstance.FormGroup.get('Group').value === 'Processes' ? dialog.componentInstance.FormGroup.get('JobAction').value : null;
        const CommandName = dialog.componentInstance.FormGroup.get('Group').value === 'Commands' ? dialog.componentInstance.FormGroup.get('JobAction').value : null;
        const CronTrigger = dialog.componentInstance.FormGroup.get('CronTrigger').value;
        const StartDate = dialog.componentInstance.FormGroup.get('StartDate').value.toJSON();
        const EndDate = dialog.componentInstance.FormGroup.get('EndDate').value.toJSON();
        const JobData = dialog.componentInstance.FormGroup.get('JobData').value;
        this.admin.addSchedulerJob(JobName, ProcessName, CommandName, JobData, CronTrigger, StartDate, EndDate).then(result => {
          console.log(result);
          this.message = null;
        }).catch(() => {
        });
      }
    });
  }

  addTrigger(schedule: Scheduled) {
    const dialog = this.app.dialogue('Templates', 'notification_important',
      'Create Trigger', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      JobName: [{value: schedule.JobName, disabled: true}, Validators.required],
      TriggerName: [null, Validators.required],
      CronTrigger: [null, Validators.required],
      StartDate: [new Date(), Validators.required],
      EndDate: [new Date(), Validators.required],
      JobData: ['{}', Validators.required],
    });
    dialog.componentInstance.FormFields = [
      {
        type: 'input',
        label: 'Job Name',
        control: 'JobName'
      },
      {
        type: 'input',
        label: 'Trigger Name',
        control: 'TriggerName'
      },
      {
        type: 'input',
        label: 'Cron Trigger',
        control: 'CronTrigger'
      },
      {
        type: 'date',
        label: 'Start Date',
        control: 'StartDate'
      },
      {
        type: 'date',
        label: 'End Date',
        control: 'EndDate'
      },
      {
        type: 'monaco',
        label: 'Job Data:',
        control: 'JobData'
      }];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const JobName = dialog.componentInstance.FormGroup.get('JobName').value;
        const TriggerName = dialog.componentInstance.FormGroup.get('TriggerName').value;
        const CronTrigger = dialog.componentInstance.FormGroup.get('CronTrigger').value;
        const StartDate = dialog.componentInstance.FormGroup.get('StartDate').value.toJSON();
        const EndDate = dialog.componentInstance.FormGroup.get('EndDate').value.toJSON();
        const JobData = dialog.componentInstance.FormGroup.get('JobData').value;
        this.admin.addSchedulerTrigger(JobName, TriggerName, JobData, CronTrigger, StartDate, EndDate).then(result => {
          console.log(result);
          this.message = null;
        }).catch(() => {
        });
      }
    });
  }

  deleteTrigger(schedule: Scheduled) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Delete Trigger "${schedule.TriggerName}" ?`, null, null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Delete'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      TriggerName: [{value: schedule.TriggerName, disabled: true}],
    });
    dialog.componentInstance.FormFields = [];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const TriggerName = dialog.componentInstance.FormGroup.get('TriggerName').value;
        this.admin.deleteSchedulerTrigger(TriggerName).then(result => {
          console.log(result);
          this.message = null;
        }).catch(() => {
        });
      }
    });
  }

  expandSchedule(schedule: Scheduled | null) {
    this.expandedSchedule = schedule;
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
