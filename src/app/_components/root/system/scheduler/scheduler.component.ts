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
  schedulerColumns = ['Group', 'JobName', 'JobAction', 'Action'];
  triggerColumns = ['TriggerName', 'PrevRun', 'NextRun', 'TTL', 'State', 'JobContext', 'Action'];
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
      this.SCHEDULER_DATA = [];
      result.forEach(schedule => {
        const Triggers = [];
        result.forEach(item => {
          if (item.JobName === schedule.JobName) {
            const Trigger = {
              TriggerName: item.TriggerName,
              PrevRun: item.PrevRun,
              NextRun: item.NextRun,
              JobContext: item.JobContext,
              State: item.State,
              TTL: null,
              PrevRunView: null,
              NextRunView: null,
            };
            Trigger.TTL = this.msToTime(new Date(Trigger.NextRun).getTime() - new Date().getTime());
            Trigger.PrevRunView = new Date(Trigger.PrevRun).toLocaleString('RU');
            Trigger.NextRunView = new Date(Trigger.NextRun).toLocaleString('RU');
            Triggers.push(Trigger);
          }
        });
        Triggers.forEach(Trigger => {
          const interval = setInterval(() => {
            if (new Date(Trigger.NextRun) > new Date()) {
              Trigger.TTL = this.msToTime(new Date(Trigger.NextRun).getTime() - new Date().getTime());
            } else if (Trigger.State !== 'Paused') {
              const ttl = new Date(Trigger.NextRun).getTime() - new Date(Trigger.PrevRun).getTime();
              Trigger.PrevRun = Trigger.NextRun;
              Trigger.NextRun = new Date(new Date(Trigger.NextRun).getTime() + ttl).toJSON();
              Trigger.PrevRunView = new Date(Trigger.PrevRun).toLocaleString('RU');
              Trigger.NextRunView = new Date(Trigger.NextRun).toLocaleString('RU');
            } else {
              Trigger.TTL = '--:--:--';
              clearInterval(interval);
            }
          }, 1000);
        });
        schedule.TriggerSource = new MatTableDataSource<Scheduled>(Triggers);
        this.SCHEDULER_DATA.push(schedule);
      });
      this.SCHEDULER_DATA = this.app.uniq_array(this.SCHEDULER_DATA, 'JobName');
      this.SchedulerSource = new MatTableDataSource<Scheduled>(this.SCHEDULER_DATA);
      this.message = null;
    }).catch(error => {
      this.message = error;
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
      CronDayOfWeek: ['?', Validators.required],
      CronTrigger: [null, Validators.required],
      StartDate: [new Date(), Validators.required],
      EndDate: [new Date(), Validators.required],
      JobData: ['{}', Validators.required],
    });
    dialog.componentInstance.FormFields = [
      [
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
      ],
      // [
      //   {
      //     type: 'input',
      //     label: 'Day of week',
      //     control: 'CronDayOfWeek',
      //     pattern: '[[1-7],\\-,\\*,\\?,\\/,L,\\#]'
      //   },
      //   {
      //     type: 'input',
      //     label: 'Month',
      //     control: 'CronTrigger'
      //   },
      //   {
      //     type: 'input',
      //     label: 'Day of month',
      //     control: 'CronTrigger'
      //   }
      // ],
      // [
      //   {
      //     type: 'input',
      //     label: 'Hours',
      //     control: 'CronTrigger'
      //   },
      //   {
      //     type: 'input',
      //     label: 'Minutes',
      //     control: 'CronTrigger'
      //   },
      //   {
      //     type: 'input',
      //     label: 'Seconds',
      //     control: 'CronTrigger'
      //   }
      // ],
      [
        {
          type: 'date',
          label: 'Start Date',
          control: 'StartDate'
        },
        {
          type: 'date',
          label: 'End Date',
          control: 'EndDate'
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Job Data:',
          control: 'JobData'
        }
      ]];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const JobName = dialog.componentInstance.FormGroup.get('JobName').value;
        const ProcessName = dialog.componentInstance.FormGroup.get('Group').value === 'Processes' ? dialog.componentInstance.FormGroup.get('JobAction').value : null;
        const CommandName = dialog.componentInstance.FormGroup.get('Group').value === 'Commands' ? dialog.componentInstance.FormGroup.get('JobAction').value : null;
        const CronTrigger = dialog.componentInstance.FormGroup.get('CronTrigger').value;
        const StartDate = dialog.componentInstance.FormGroup.get('StartDate').value.toJSON();
        const EndDate = dialog.componentInstance.FormGroup.get('EndDate').value.toJSON();
        const JobData = dialog.componentInstance.FormGroup.get('JobData').value;
        this.admin.addSchedulerJob(JobName, ProcessName, CommandName, JobData, CronTrigger, StartDate, EndDate).then(() => {
          this.getInfo();
          this.message = null;
        }).catch(error => {
          this.message = error;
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
      [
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
        }
      ],
      [
        {
          type: 'date',
          label: 'Start Date',
          control: 'StartDate'
        },
        {
          type: 'date',
          label: 'End Date',
          control: 'EndDate'
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Job Data:',
          control: 'JobData'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const JobGroup = schedule.Group;
        const JobName = dialog.componentInstance.FormGroup.get('JobName').value;
        const TriggerName = dialog.componentInstance.FormGroup.get('TriggerName').value;
        const CronTrigger = dialog.componentInstance.FormGroup.get('CronTrigger').value;
        const StartDate = dialog.componentInstance.FormGroup.get('StartDate').value.toJSON();
        const EndDate = dialog.componentInstance.FormGroup.get('EndDate').value.toJSON();
        const JobData = dialog.componentInstance.FormGroup.get('JobData').value;
        this.admin.addSchedulerTrigger(JobGroup, JobName, TriggerName, JobData, CronTrigger, StartDate, EndDate).then(() => {
          this.getInfo();
          this.message = null;
        }).catch(error => {
          this.message = error;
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
        this.admin.deleteSchedulerTrigger(TriggerName).then(() => {
          this.getInfo();
          this.message = null;
        }).catch(error => {
          this.message = error;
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
