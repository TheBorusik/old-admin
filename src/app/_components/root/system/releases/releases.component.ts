import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {AddScriptDialogComponent} from "./add-script-dialog/add-script-dialog.component";
import {MatPaginator} from "@angular/material/paginator";
import {animate, animation, keyframes, state, style, transition, trigger, useAnimation} from "@angular/animations";
import {CustomTable, ReleasesService, TableSchema} from "../../../../_services/releases/releases.service";
import {Validators} from "@angular/forms";
import {AddSystemDialogComponent, Service} from "./add-system-dialog/add-system-dialog.component";
import {AddRestartDialogComponent} from "./add-restart-dialog/add-restart-dialog.component";
import {JoinReleasesDialogComponent} from "./join-releases-dialog/join-releases-dialog.component";
import {MatDialog} from "@angular/material/dialog";
import {WebSocketService} from '../../../../_services/web-socket/web-socket.service';
import {SubscriptionLike, filter} from 'rxjs';
import { AggregateReleasesDialogComponent } from './aggregate-releases-dialog/aggregate-releases-dialog.component';

export enum ReleaseModes {
  Single = 'Single',
  Join = 'Join',
  Aggregate = 'Aggregate'
}

export interface ReleaseData {
  Stages: StageType[];
  ReleaseMode?: ReleaseModes;
}

export interface BaseReleaseData {
  Processes: any[];
  Adapters: any[];
  Applications: any[];
}

export type StageType = ScriptStage | StackStage | RestartStage;

export interface StageBase {
  Type: 'SCRIPT' | 'STACK' | 'RESTART';
  Order: number;
  ReleaseId?: number; // only for aggregate releases
}

export interface ScriptStage extends StageBase {
  Type: 'SCRIPT';
  Scripts: Script[]
}

export interface StackStage extends StageBase {
  Type: 'STACK';
  Services: Service[]
}

export interface RestartStage extends StageBase {
  Type: 'RESTART';
  Adapters: SystemConfig[],
  Applications: SystemConfig[],
}

export interface SystemConfig {
  AdapterType: string;
  ServiceName: string;
  ImageName: string;
  ImageTag: string;
}

export interface Script {
  Order: number;
  Database: string;
  Table: TableSchema;
  Models: any[],
  Script: string
}

export interface ValidationResult {
  Id: number;
  IsValid: boolean;
  Errors: string[]
}


export type ReleaseStates = 'DRAFT' | 'CODE_REVIEW' | 'APPROVED' | 'RELEASED' | 'BUILDING' | 'JOINED';
export type Actions =
  'RELEASE.ADD' |
  'RELEASE.DELETE' |
  'RELEASE.STRUCTURE' |
  'RELEASE.CODE_REVIEW' |
  'RELEASE.APPROVE' |
  'RELEASE.DRAFT' |
  'RELEASE.STOP' |
  'RELEASE.UP' |
  'RELEASE.DOWN' |
  'RELEASE.VALIDATE' |
  'RELEASE.BUILD' |
  'RELEASE.JOIN' |
  'RELEASE.GET_FILE' |
  'RELEASE.MAKE_FILE' |
  'RELEASE.EDIT' |
  'STAGE.ADD' |
  'STAGE.DELETE' |
  'SCRIPT.ADD' |
  'SCRIPT.VIEW' |
  'SCRIPT.EDIT' |
  'SCRIPT.DELETE' |
  'STACK.ADD/EDIT';

export interface ReleaseUpdateEvent {
  Action: string,
  Release: Release
}

export interface Release {
  Id: number;
  Version: number;
  //BaseVersion: number;
  CreatedAt: string;
  ConfirmedAt: string;
  CreatedBy: string;
  ApprovedBy: string;
  Jira: string;
  FileId: string;
  State: ReleaseStates;
  Conflicts: Conflicts;
  ReleaseData: ReleaseData;
  ReleaseStructure: object;
  BaseReleaseData: BaseReleaseData;
  BuildStart: string;
  Builded: string;
  // --- ONLY FRONT-END PROPS ---
  LiveErrors?: string[];
  timer?: string;
  flipAnimationTrigger?: boolean;
  animationTrigger?: 'ADD' | 'DELETE';
}

export interface Conflicts {
  PipelineErrors: string[]
}

interface BuildTimeWorkerMessageData {
  releaseId: number;
}

interface BuildTimeWorkerSendMessageData {
  action: BuildTimeWorkerAction;
  releaseId?: number;
}

type BuildTimeWorkerAction = 'setBuildReleaseInterval' | 'clearBuildReleaseInterval' | 'clear';

const rowFlipAnimDuration = 750;
const rowAddDeleteAnimDuration = 500;

const rowAnimation = animation([
  animate(`${rowFlipAnimDuration}ms linear`,
    keyframes([
      style({transform: 'rotateX(0deg)', offset: 0}),
      style({transform: 'rotateX(-90deg)', offset: 0.5}),
      style({transform: 'rotateX(0deg)', offset: 1})
    ])
  )
]);

const rowAddAnimation = animation([
  animate(`${rowAddDeleteAnimDuration}ms cubic-bezier(0.455, 0.030, 0.515, 0.955)`,
    keyframes([
      style({transform: 'rotateX(-90deg)',opacity: 0, offset: 0, 'line-height': 0}),
      style({transform: 'rotateX(0deg)',opacity: 1, offset: 1, 'line-height': 1}),
    ])
  )
]);

const rowDeleteAnimation = animation([
  animate(`${rowAddDeleteAnimDuration}ms cubic-bezier(0.455, 0.030, 0.515, 0.955)`,
    keyframes([
      style({transform: 'rotateX(0deg)',opacity: 1, offset: 0, 'line-height': 1}),
      style({transform: 'rotateX(-90deg)',opacity: 0, offset: 1, 'line-height': 0}),
    ])
  )
]);

@Component({
  selector: 'app-releases',
  templateUrl: './releases.component.html',
  styleUrls: ['./releases.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
    trigger('rowAnimation', [
      transition('true <=> false', useAnimation(rowAnimation)),
    ]),
    trigger('rowAddRemoveAnimation', [
      transition('* => ADD', useAnimation(rowAddAnimation)),
      transition('* => DELETE', useAnimation(rowDeleteAnimation)),
    ]),
  ]
})
export class ReleasesComponent implements OnInit, AfterViewInit, OnDestroy {

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'sql',
    readOnly: true
  };

  loading: boolean = true;
  RELEASES: Release[];
  dataSource: MatTableDataSource<Release>;
  expandedRelease: Release;
  expandedStage: StageType;
  expandedStageItem: Script;
  releaseColumns: string[];
  stageColumns: string[];
  itemColumns: string[];
  modelsColumns: string[];
  systemColumns: string[];
  restartColumns: string[];
  eventSub: SubscriptionLike;

  FilterStates: string[];
  worker: Worker;

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  private timerFormatter = new Intl.DateTimeFormat('ru', {
    hour: "numeric",
    minute: "numeric",
    second: "numeric"
  });

  constructor(public app: AppService, public adminArea: AdminAreaService, public dialog: MatDialog, public releasesService: ReleasesService, public ws: WebSocketService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases';
    this.dataSource = new MatTableDataSource<Release>();
    this.releaseColumns = ['Id', 'Version', 'State', 'Jira', 'CreatedBy', 'ApprovedBy', 'Conflicts', 'Builded', 'Action'];
    this.stageColumns = ['Order', 'Type', 'Action'];
    this.itemColumns = ['Order', 'Database', 'Table', 'Model', 'Info', 'Action'];
    this.systemColumns = ['RepositoryName', 'MergeRequest', 'MergeRequestUrl'];
    this.restartColumns = ['AdapterType', 'ServiceName'];
    this.modelsColumns = [];
    this.RELEASES = [];

  }

  ngOnInit(): void {
    this.worker = new Worker(new URL('../../../../build-release.worker', import.meta.url));
    this.worker.onmessage = ({ data }) => this.handleBuildTimeWorkerMessage(data);
  }

  ngAfterViewInit(): void {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAllReleases();
        this.eventSub = this.ws.events.pipe(
          filter((res) => res.Payload.Type === "AdminArea.Releases.ReleaseUpdatedEvent")
        ).subscribe((res) => this.handleUpdateReleaseEvent(res.Payload.Payload as ReleaseUpdateEvent));
        clearInterval(interval);
      }
    }, 100);
  }

  checkIsReleaseBuilding(release: Release): boolean {
    return release.State === 'BUILDING';
  }

  sortReleases(releases: Release[]) {
    this.RELEASES = releases.sort((a, b) => {
      if (a.Id < b.Id) {
        return 1;
      }

      if (a.Id > b.Id) {
        return -1;
      }

      return 0;
    })

    return this.RELEASES;
  }

  getTimespents() {
    const dialog = this.app.dialogue('Templates', 'not_started',
      'Write sprint number', null, null, {
        width: '30%',
        Theme: 'accent',
        Submit: 'GetFile'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Sprint: [null]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'number',
          label: 'Sprint',
          control: 'Sprint'
        },
      ]
    ];

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const sprint = dialog.componentInstance.FormGroup.value.Sprint;
        this.loading = true;
        this.releasesService.getTimespentsFile(sprint)
          .then(url => {
            this.adminArea.getFile(url);
          })
          .catch(e => console.log(e))
          .finally(() => this.loading = false);
      }
    });
  }

  handleSearchReleaseEnter(rawSearchValue: string): void {
    const searchValue = rawSearchValue.trim();

    if (searchValue.length === 0) {
      this.getAllReleases();

      return;
    }

    this.searchRelease(searchValue);
  }

  searchRelease(taskNumber: string) {
    this.RELEASES = [];
    this.dataSource.data = [];
    this.expandedRelease = null;
    this.expandedStage = null;
    this.expandedStageItem = null;
    this.sendBuildTimerWorkerMessage({
      action: 'clear'
    });
    this.loading = true;
    this.releasesService.getReleases([], null, taskNumber)
      .then(releases => {
        releases.forEach(release => {
          if (this.checkIsReleaseBuilding(release)) {
            this.sendBuildTimerWorkerMessage({
              action: 'setBuildReleaseInterval',
              releaseId: release.Id
            });
          }
        })
        this.dataSource.data = this.sortReleases(releases);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  getAllReleases() {
    this.RELEASES = [];
    this.dataSource.data = [];
    this.expandedRelease = null;
    this.expandedStage = null;
    this.expandedStageItem = null;
    this.sendBuildTimerWorkerMessage({
      action: 'clear'
    });
    this.loading = true;
    this.releasesService.getReleases(this.FilterStates)
      .then(releases => {
        releases.forEach(release => {
          if (this.checkIsReleaseBuilding(release)) {
            this.sendBuildTimerWorkerMessage({
              action: 'setBuildReleaseInterval',
              releaseId: release.Id
            });
          }
        })
        this.dataSource.data = this.sortReleases(releases);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  moreReleases() {
    this.loading = true;
    const ids = this.RELEASES.map(x => x.Id)
    this.releasesService.getReleases(this.FilterStates, ids)
      .then(releases => {
        releases.forEach(release => {
          if (this.checkIsReleaseBuilding(release)) {
            this.sendBuildTimerWorkerMessage({
              action: 'setBuildReleaseInterval',
              releaseId: release.Id
            });
          }
        })
        this.RELEASES = this.RELEASES.concat(releases);
        this.dataSource.data = this.sortReleases(this.RELEASES);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  joinReleases() {
    const dialogRef = this.dialog.open(JoinReleasesDialogComponent, {
      width: '80%',
      height: '90%',
      panelClass: 'dialog',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.Releases) {
        this.releasesService.joinReleases((result.Releases as Release[]).map(x=>x.Id))
          .catch(e => console.log(e));
      }
    });
  }

  openAggregateReleasesDialog(aggregateRelease?: Release) {
    const dialogRef = this.dialog.open(AggregateReleasesDialogComponent, {
      width: '80%',
      height: '88%',
      panelClass: 'dialog',
      data: {
        release: aggregateRelease || null
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      const releasesIds: number[] = result?.releasesIds || [];

      if (releasesIds.length === 0) {
        return;
      }

      (
        aggregateRelease
          ? this.releasesService.updateAggregatedRelease(aggregateRelease.Id, releasesIds)
          : this.releasesService.aggregateReleases(releasesIds)
      ).catch(e => console.log(e));
    });
  }

  addRelease(): void {
    const dialog = this.app.dialogue('Templates', 'not_started',
      'Insert JIRA task url', null, null, {
        width: '20%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Jira: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Jira',
          control: 'Jira',
          pattern: 'https://task.devgfs.org/browse/[a-zA-Z]+-\\d+',
          patternMessage: 'Pattern -> https://task.devgfs.org/browse/ABC-XXX'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const jira = dialog.componentInstance.FormGroup.value.Jira;
        this.releasesService.addRelease(jira)
          .catch(e => console.log(e));
      }
    });
  }

  changeReleaseStatus(releaseId: number, nextState: string) {
    this.releasesService.changeReleaseStatus(releaseId, nextState)
      .catch(e => console.log(e));
  }

  approveRelease(release: Release) {
    this.releasesService.changeReleaseStatus(release.Id, 'APPROVED')
      .catch(e => console.log(e));
  }

  draftRelease(release: Release) {
    this.releasesService.changeReleaseStatus(release.Id, 'DRAFT')
      .catch(e => console.log(e));
  }

  deleteRelease(release: Release) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Are you sure ? ReleaseId=${release.Id}`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.releasesService.deleteRelease(release)
          .catch(e => console.log(e));
      }
    });
  }

  updateRelease(release: Release) {
    this.releasesService.updateRelease(release)
      .catch(e => console.log(e));
  }

  // check is release ready to build
  validateRelease(release: Release) {
    this.releasesService.isReleaseReadyToBuild(release.Id)
      .then(result => {
        const currentRelease = this.RELEASES.find(release => release.Id === result.Id);

        currentRelease.LiveErrors = result.Errors;

        if (result.IsValid) {
          this.app.say("success", `Release ID=${result.Id} is ready.`)
        } else {
          this.app.say("warn", `Release ID=${release.Id} is not ready.`)
        }
      })
      .catch(e => console.log(e));
  }

  buildRelease(release: Release) {
    this.releasesService.buildRelease(release.Id, '')
      .catch(e => console.log(e));
  }

  makeReleaseFile(release: Release) {
    this.loading = true;
    this.releasesService.makeReleaseFile(release)
      .then(fileId => {
        release.FileId = fileId;
        this.app.say("primary", `Release ${release.Version} zip file created.`)
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  getReleaseFile(release: Release) {
    this.getFile(release.FileId);
  }

  getFile(fileId: string) {
    const link = document.createElement('a');
    link.href = `/files/${fileId}`;
    link.target = '_blank';
    link.click();
    document.removeChild(link);
  }


  expandStageItem(stageItem: Script) {
    this.expandedStageItem = stageItem;
    if (stageItem && stageItem.Table.Name != CustomTable.Name) {
      this.modelsColumns = Object.keys(stageItem.Models[0]);
    }
  }

  expandStage(stage: StageType) {
    this.expandedStage = stage;
  }

  expandRelease(release: Release | null) {
    this.expandedRelease = release;
  }

  addStage(release: Release) {

    const dialog = this.app.dialogue('Templates', 'not_started',
      'Select stage type', null, null, {
        width: '20%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Type: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: ['SCRIPT', 'STACK', 'RESTART'],
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const type = dialog.componentInstance.FormGroup.value.Type;
        let stages = [...release.ReleaseData.Stages];
        switch (type) {
          case 'SCRIPT': {
            stages.push({
              Order: stages.length + 1,
              Type: type,
              Scripts: []
            })
            break;
          }
          case 'STACK': {
            stages.push({
              Order: stages.length + 1,
              Type: type,
              Services: [],
            })
            break;
          }
          case 'RESTART' : {
            stages.push({
              Order: stages.length + 1,
              Type: type,
              Adapters: [],
              Applications: []
            })
            break;
          }
        }

        release.ReleaseData.Stages = stages;
        this.updateRelease(release);
      }
    });
  }

  deleteStage(release: Release, stage: StageType) {
    let stages = [...release.ReleaseData.Stages];
    release.ReleaseData.Stages = stages.filter(x => x != stage).map((x: ScriptStage) => {
      if (x.Order > stage.Order) {
        x.Order = x.Order - 1;
      }
      return x;
    });
    this.updateRelease(release);
  }

  addScript(release: Release, stage: ScriptStage) {
    const included = stage.Scripts.reduce((result, item) => {
      (result[item.Database] || (result[item.Database] = [])).push(item.Table.Name);
      return result;
    }, {})

    const dialogRef = this.dialog.open(AddScriptDialogComponent, {
      width: '80%',
      height: '90%',
      panelClass: 'dialog',
      data: {
        Included: included
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        let scripts = [...stage.Scripts];
        result.Order = stage.Scripts.length + 1;
        scripts.push(result);
        stage.Scripts = scripts;
        this.updateRelease(release);
      }
    });
  }

  viewReleaseStructure(release: Release) {
    this.app.dialogue('CodeMirror', 'launch',
      `Release Structure`, 'Value', null, {
        CodeMirror: JSON.stringify(release.ReleaseStructure, null, 4),
        Language: 'json',
        width: '70%',
        height: '70%',
        Submit: 'Ok'
      });
  }

  viewScript(release: Release, stage: ScriptStage, item: Script) {
    if (item.Table.Name == CustomTable.Name) {
      this.app.dialogue('CodeMirror', 'launch',
        `${item.Database} - ${item.Table.Name}`, 'Value', null, {
          CodeMirror: item.Script,
          Language: 'sql',
          width: '70%',
          height: '70%',
          Submit: 'Ok'
        });
    } else {
      this.loading = true;
      this.releasesService.getScript(item.Database, item.Table, item.Models)
        .then(script => {
          this.app.dialogue('CodeMirror', 'launch',
            `${item.Database} - ${item.Table.Name}`, 'Value', null, {
              CodeMirror: script,
              Language: 'sql',
              width: '70%',
              height: '70%',
              Submit: 'Ok'
            });
        })
        .catch(e => console.log(e))
        .finally(() => this.loading = false);
    }
  }

  editScript(release: Release, stage: ScriptStage, item: Script) {
    const dialogRef = this.dialog.open(AddScriptDialogComponent, {
      width: '80%',
      height: '90%',
      panelClass: 'dialog',
      data: {
        Type: 'EDIT',
        Database: item.Database,
        Table: item.Table,
        Models: item.Models,
        CustomScript: item.Script
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      let scripts = stage.Scripts.filter(x => x != item);
      result.Order = item.Order;
      scripts.push(result);
      stage.Scripts = scripts.sort((a, b) => a.Order - b.Order);
      this.updateRelease(release);
    });

  }

  deleteScript(release: Release, stage: ScriptStage, item: Script) {
    const scripts = stage.Scripts.filter(x => !(x.Table.Name == item.Table.Name && x.Database == item.Database));
    stage.Scripts = scripts.map(x => {
      if (x.Order > item.Order) {
        x.Order = x.Order - 1;
      }
      return x;
    })
    this.updateRelease(release);
  }

  hasStack(release: Release, stage: StackStage) {
    return stage.Services?.length > 0;
  }

  hasRestart(release: Release, stage: RestartStage) {
    return stage.Adapters?.length > 0 || stage.Applications?.length > 0;
  }

  editSystem(release: Release, stage: StackStage) {
    const dialogRef = this.dialog.open(AddSystemDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release, Services: stage.Services}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        stage.Services = result.Services;
        this.updateRelease(release);
      }
    })
  }

  editRestart(release: Release, stage: RestartStage) {
    const dialogRef = this.dialog.open(AddRestartDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release, Adapters: stage.Adapters, Applications: stage.Applications}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        stage.Adapters = [...result.Adapters];
        stage.Applications = [...result.Applications];
        this.updateRelease(release);
      }
    })

  }

  showErrors(release: Release) {
    this.app.dialogue('CodeMirror', 'launch', 'Release ' + release.Id, 'Live Errors', null, {
      CodeMirror: JSON.stringify(release.LiveErrors, null, 4),
      Language: 'json',
      width: '70%',
      height: '70%',
      Submit: 'OK'
    });
  }

  showBuildErrors(release: Release) {
    this.app.dialogue('CodeMirror', 'launch', 'Release ' + release.Id, 'Last Build Errors', null, {
      CodeMirror: JSON.stringify(release.Conflicts, null, 4),
      Language: 'json',
      width: '70%',
      height: '70%',
      Submit: 'OK'
    });
  }

  getStageTypeLabel(stage: StageType): string {
    const { Type, ReleaseId } = stage;

    if (ReleaseId) {
      return `${Type} - ${ReleaseId}`;
    }

    return Type;
  }

  getScriptColor(name: string) {
    if (this.app.AppMode === 'light-theme') {
      switch (name) {
        case 'observer':
          return '#FDEDB9';
        case 'auth':
          return '#E9C0BA';
        case 'backpay':
          return '#F0F3C8';
        case 'wfmconfig':
          return '#CCDCEC';
        default:
          return 'none'
      }
    } else {
      switch (name) {
        case 'observer':
          return '#513F03';
        case 'auth':
          return '#3C1913';
        case 'backpay':
          return '#42450F';
        case 'wfmconfig':
          return '#172A3D';
        default:
          return 'none'
      }
    }
  }

  getStageColor(name: string) {
    switch (name) {
      case 'SCRIPT':
        return '#569CD6';
      case 'STACK':
        return '#C6D8FF';
      case 'RESTART':
        return 'forestgreen';

      default:
        return 'none'
    }
  }

  getReleaseColor(release: Release) {
    if (this.app.AppMode === 'light-theme') {
      switch (release.State) {
        case 'DRAFT':
          return '';
        case 'CODE_REVIEW':
          return '#BAE1FF'//'#C6D8FF'
        case 'APPROVED':
          return '#FFFADD'//'#195c874a'
        case 'RELEASED':
          return '#C6F8E5'//'#19877c4a';
        default:
          return ''
      }
    } else {
      switch (release.State) {
        case 'DRAFT':
          return '';
        case 'CODE_REVIEW':
          return '#1C333C'//'#C6D8FF'
        case 'APPROVED':
          return '#20427B'//'#195c874a'
        case 'RELEASED':
          return '#174741'//'#19877c4a';
        default:
          return ''
      }
    }
  }

  checkReleaseModeIconVisible(release: Release): boolean {
    const releaseMode: ReleaseModes = release.ReleaseData?.ReleaseMode;

    return !!releaseMode && (releaseMode !== ReleaseModes.Single);
  }

  getReleaseModeIcon(release: Release): string {
    return release.ReleaseData.ReleaseMode === ReleaseModes.Join ? 'join_inner' : 'layers';
  }

  canAction(action: Actions, release: Release) {
    const isAggregateRelease = release.ReleaseData?.ReleaseMode === ReleaseModes.Aggregate;
    const hasNoValidationErrors = release.LiveErrors?.length === 0;
    const hasNoConflicts = !release.Conflicts;

    switch (action) {
      case 'RELEASE.ADD' :
        return release.State == "DRAFT";
      case 'RELEASE.DELETE' :
        return release.State == "DRAFT";
      case 'RELEASE.CODE_REVIEW' :
        return (release.State == "DRAFT") && !isAggregateRelease && hasNoConflicts;
      case 'RELEASE.STRUCTURE' :
        return release.State == "APPROVED" && release.Builded;
      case 'RELEASE.APPROVE':
        return release.State == "CODE_REVIEW" || (isAggregateRelease && (release.State === 'DRAFT') && hasNoValidationErrors);
      case 'RELEASE.DRAFT':
        return release.State == "CODE_REVIEW" || release.State == "APPROVED";
      case 'RELEASE.STOP':
        return release.State == "BUILDING";
      case 'RELEASE.UP' :
        let up = this.RELEASES.some(x => x.State == "APPROVED" && x.Version > release.Version);
        return release.State == "APPROVED" && up;
      case 'RELEASE.DOWN' :
        let down = this.RELEASES.some(x => x.State == "APPROVED" && x.Version < release.Version);
        return release.State == "APPROVED" && down;
      case 'RELEASE.JOIN' :
        return release.State == "RELEASED";
      case 'RELEASE.VALIDATE':
        return release.State == "APPROVED" || (isAggregateRelease && (release.State !== 'BUILDING'));
      case 'RELEASE.BUILD':
        //let push = this.RELEASES.some(x => x.State == "APPROVED" && x.Version < release.Version);
        return release.State == "APPROVED"; //&& !push;
      case 'RELEASE.GET_FILE' :
        return release.FileId != null;
      case 'RELEASE.MAKE_FILE' :
        return release.State == "APPROVED";
      case 'RELEASE.EDIT':
        return (release.State == "DRAFT") && isAggregateRelease;
      case 'STAGE.ADD' :
        return (release.State == "DRAFT") && !isAggregateRelease;
      case 'STAGE.DELETE' :
        return (release.State == "DRAFT") && !isAggregateRelease;
      case 'SCRIPT.ADD' :
        return release.State == "DRAFT";
      case 'SCRIPT.EDIT' :
        return release.State == "DRAFT";
      case 'SCRIPT.VIEW' :
        return true;
      case 'SCRIPT.DELETE' :
        return release.State == "DRAFT";
      case 'STACK.ADD/EDIT' :
        return (release.State == "DRAFT") && !isAggregateRelease;
    }
  }

  getJiraLinks(release: Release): { url: string; code: number }[] {
    return release.Jira
      .split(';')
      .map(url => ({
        url,
        code: Number(url.substring(url.indexOf('-') + 1))
      }))
      .sort((x, y) => x.code - y.code);
  }

  private handleUpdateReleaseEvent(eventData: ReleaseUpdateEvent): void {
    const {
      Action: action,
      Release: updatedRelease
    } = eventData;
    const currentRelease: Release = this.RELEASES.find(release => release.Id === updatedRelease.Id);

    switch (action) {
      case "created":
        this.setReleaseRowAnimation(updatedRelease, null, 'ADD');
        this.RELEASES.push(updatedRelease);
        this.dataSource.data = this.sortReleases(this.RELEASES);
        break;

      case "deleted":
        if (!currentRelease) {
          return;
        }

        this.sendBuildTimerWorkerMessage({
          action: 'clearBuildReleaseInterval',
          releaseId: currentRelease.Id
        });

        this.setReleaseRowAnimation(currentRelease, () => {
          const currentReleaseIndex = this.RELEASES.findIndex(release => release.Id === currentRelease.Id);

          this.RELEASES.splice(currentReleaseIndex, 1);

          if (this.expandedRelease?.Id === currentRelease.Id) {
            this.expandedRelease = null;
            this.expandedStage = null;
            this.expandedStageItem = null;
          }

          this.dataSource.data = this.sortReleases(this.RELEASES);
        }, 'DELETE');
        break;

      case "changed":
        if (!currentRelease) {
          return;
        }

        this.setReleaseRowAnimation(currentRelease, () => {
          const isStateChanged = currentRelease.State !== updatedRelease.State;
          const isBuildStateChanged = (currentRelease.State === 'BUILDING') && (updatedRelease.State === 'APPROVED');
          const isBuilding = this.checkIsReleaseBuilding(updatedRelease);
          const isExpandedReleaseChanged = this.expandedRelease?.Id === currentRelease.Id;

          updatedRelease.animationTrigger = currentRelease.animationTrigger;
          updatedRelease.flipAnimationTrigger = currentRelease.flipAnimationTrigger;
          updatedRelease.timer = isBuilding ? this.getReleaseTimer(updatedRelease) : null;

          if (isExpandedReleaseChanged) {
            this.expandedStageItem = null;
            this.expandedRelease = isStateChanged ? null : this.expandedRelease;

            if (this.expandedRelease && this.expandedStage) {
              let newExpandedStage: StageType;

              if (currentRelease.ReleaseData.ReleaseMode === ReleaseModes.Aggregate) {
                newExpandedStage = updatedRelease.ReleaseData.Stages.find(stage => stage.ReleaseId === this.expandedStage.ReleaseId);
              } else {
                newExpandedStage = updatedRelease.ReleaseData.Stages.find(stage => stage.Type === this.expandedStage.Type);
              }

              this.expandedStage = newExpandedStage || null;
            }
          }

          if (isBuildStateChanged && updatedRelease.Version) {
            this.app.say("primary", `Release ${updatedRelease.Version} successfully builded`)
          }

          this.sendBuildTimerWorkerMessage({
            action: isBuilding ? 'setBuildReleaseInterval' : 'clearBuildReleaseInterval',
            releaseId: currentRelease.Id
          });

          // preserve old release ref for correct animation
          Object.keys(currentRelease).forEach(key => delete currentRelease[key]);
          Object.assign(currentRelease, updatedRelease);

          this.dataSource.data = this.sortReleases(this.RELEASES);
        });

        break;
    }
  }

  private setReleaseRowAnimation(release: Release, animEndCb?: VoidFunction, rowHeightAnimation?: 'ADD' | 'DELETE'): void {
    if (rowHeightAnimation) {
      release.animationTrigger = rowHeightAnimation;
    } else {
      release.flipAnimationTrigger = !release.flipAnimationTrigger;
    }

    if (!animEndCb) {
      return;
    }

    const animEndTimeout: number = rowHeightAnimation ? rowAddDeleteAnimDuration : Math.floor(rowFlipAnimDuration / 2);

    setTimeout(animEndCb, animEndTimeout);
  }

  private handleBuildTimeWorkerMessage(receivedData: BuildTimeWorkerMessageData): void {
    const { releaseId } = receivedData;
    const release: Release = this.RELEASES.find(item => item.Id === releaseId);

    if (!release) {
      this.sendBuildTimerWorkerMessage({
        action: 'clearBuildReleaseInterval',
        releaseId
      });

      return;
    }

    release.timer = this.getReleaseTimer(release);
  }

  private sendBuildTimerWorkerMessage(data: BuildTimeWorkerSendMessageData): void {
    this.worker.postMessage(data);
  }

  private getReleaseTimer(release: Release): string {
    const buildStartUTC: number = new Date(release.BuildStart).getTime();
    const nowUTC: number = Date.now();
    const elapsedLocalDateTime = new Date(nowUTC - buildStartUTC);
    const elapsedUTCDateTime = new Date(elapsedLocalDateTime.toUTCString().slice(0, -4));
    const timerWithHours = this.timerFormatter.format(elapsedUTCDateTime);

    if (timerWithHours.startsWith('00:')) {
      return timerWithHours.slice(3);
    }

    return timerWithHours;
  }

  ngOnDestroy() {
    this.worker.terminate();
    if (this.eventSub) {
      this.eventSub.unsubscribe();
    }
  }
}
