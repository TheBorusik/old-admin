import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AppService} from "../../../../_services/app/app.service";
import {MatDialog} from "@angular/material/dialog";
import {AddScriptDialogComponent} from "./add-script-dialog/add-script-dialog.component";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {animate, animation, keyframes, state, style, transition, trigger, useAnimation} from "@angular/animations";
import {CustomTable, ReleasesService, TableSchema} from "../../../../_services/releases/releases.service";
import {Validators} from "@angular/forms";
import {AddSystemDialogComponent, Service} from "./add-system-dialog/add-system-dialog.component";
import {AdminAreaService} from "../../../../_services/admin-area/admin-area.service";
import {AddRestartDialogComponent} from "./add-restart-dialog/add-restart-dialog.component";
import {JoinReleasesDialogComponent} from "./join-releases-dialog/join-releases-dialog.component";

export interface ReleaseData {
  Stages: StageType[];
}

export interface BaseReleaseData {
  Processes: any[];
  Adapters: any[];
  Applications: any[];
}

export type StageType = ScriptStage | StackStage | RestartStage;

export type ScriptStage = {
  Type: 'SCRIPT';
  Order: number;
  Scripts: Script[]
}

export type StackStage = {
  Type: 'STACK';
  Order: number;
  Services: Service[]
}

export type RestartStage = {
  Type: 'RESTART';
  Order: number;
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


export type ReleaseStates = 'DRAFT' | 'CODE_REVIEW' | 'APPROVED' | 'RELEASED' | 'BUILDING' | 'JOINED'
export type Actions =
  'RELEASE.ADD' |
  'RELEASE.DELETE' |
  'RELEASE.STRUCTURE' |
  'RELEASE.CODE_REVIEW' |
  'RELEASE.LOCK' |
  'RELEASE.UNLOCK' |
  'RELEASE.UP' |
  'RELEASE.DOWN' |
  'RELEASE.PUSH' |
  'RELEASE.JOIN' |
  'RELEASE.GET_FILE' |
  'RELEASE.MAKE_FILE' |
  'STAGE.ADD' |
  'STAGE.DELETE' |
  'SCRIPT.ADD' |
  'SCRIPT.VIEW' |
  'SCRIPT.EDIT' |
  'SCRIPT.DELETE' |
  'STACK.ADD/EDIT'

export interface Release {
  Id: number;
  Version: number;
  BaseVersion: number;
  CreatedAt: string;
  ConfirmedAt: string;
  CreatedBy: string;
  ApprovedBy: string;
  Jira: string;
  FileId: string;
  State: ReleaseStates;
  Conflicts: object;
  ReleaseData: ReleaseData;
  ReleaseStructure: object;
  BaseReleaseData: BaseReleaseData;
  PipelineErrors?: string[];
  Builded: string;
  inprogress: boolean;
  timer: string;
  stateForAnimation: ReleaseStates;
}

const rowAnimation = animation([
  animate('500ms cubic-bezier(0.455, 0.030, 0.515, 0.955)',
    keyframes([
      style({transform: 'rotateX(0deg)', offset: 0}),
      style({transform: 'rotateX(-90deg)', offset: 0.5}),
      style({transform: 'rotateX(0deg)', offset: 1})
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
      transition('* => DRAFT', useAnimation(rowAnimation)),
      transition('* => CODE_REVIEW', useAnimation(rowAnimation)),
      transition('* => APPROVED', useAnimation(rowAnimation)),
      transition('* => BUILDING', useAnimation(rowAnimation)),
      transition('* => RELEASED', useAnimation(rowAnimation)),
    ])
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

  FilterStates: string[];
  worker: Worker;

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(public app: AppService, public adminArea: AdminAreaService, public dialog: MatDialog, public releasesService: ReleasesService) {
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
    this.worker.onmessage = ({data}) => {
      this.RELEASES.find(release => release.Id === data.releaseId).timer = data.time;
    }
  }

  ngAfterViewInit(): void {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAllReleases();
        clearInterval(interval);
      }
    }, 100);
  }

  sortReleases(releases: Release[]) {
    this.RELEASES = releases.sort((a, b) => {
      if (a.Version == null && b.Version == null) {
        return b.Id - a.Id;
      }
      if (a.Version == null && b.Version != null)
        return -1;
      if (a.Version != null && b.Version == null)
        return 1;
      if (a.Version < b.Version) {
        return 1;
      }
      if (a.Version > b.Version) {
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

  searchRelease(taskNumber: string) {
    if (taskNumber.length == 0)
      return;

    this.loading = true;
    this.releasesService.searchRelease(taskNumber)
      .then(releases => {
        this.dataSource.data = this.sortReleases(releases);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  getAllReleases() {
    this.worker.postMessage({action: 'clear'});
    this.RELEASES = [];
    this.dataSource.data = [];
    this.loading = true;
    this.releasesService.getReleases(this.FilterStates)
      .then(releases => {
        releases.forEach(release => {
          if (release.State === 'BUILDING') {
            release.inprogress = true;
            release.timer = '00:00';
            this.worker.postMessage({action: 'setBuildReleaseInterval', releaseId: release.Id});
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
          if (release.State === 'BUILDING') {
            release.inprogress = true;
            release.timer = '00:00';
            this.worker.postMessage({action: 'setBuildReleaseInterval', releaseId: release.Id});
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
        this.releasesService.joinReleases(result.Releases)
          .then(release => {
//            this.RELEASES.push(release);
//            this.dataSource.data = this.sortReleases(this.RELEASES);
            this.getAllReleases();
          })
          .catch(e => console.log(e))
          .finally(() => this.loading = false);
      }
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
          pattern: 'https://jira.tlzdevstage.com/browse/BROPAY-(\\d{4})',
          patternMessage: 'Шаблон -> https://jira.tlzdevstage.com/browse/BROPAY-NNNN'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const type = dialog.componentInstance.FormGroup.value.Jira;
        this.loading = true;
        this.releasesService.addRelease(type)
          .then(release => {
            this.RELEASES.push(release);
            this.dataSource.data = this.sortReleases(this.RELEASES);
          })
          .catch(e => console.log(e))
          .finally(() => this.loading = false);
      }
    });
  }

  updateReleaseStatus(release: Release) {
    this.releasesService.updateRelease({...release, State: release.State === 'DRAFT' ? 'CODE_REVIEW' : 'DRAFT'})
      .then(updatedRelease => {
        this.makeAnimationAndSetReleaseData(updatedRelease);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  approveRelease(release: Release) {
    this.loading = true;
    this.releasesService.approveRelease(release)
      .then(result => {
        this.makeAnimationAndSetReleaseData(result);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  draftRelease(release: Release) {
    this.loading = true;
    this.releasesService.draftRelease(release)
      .then((result) => {
        if (release.inprogress) {
          this.worker.postMessage({action: 'clearBuildReleaseInterval', releaseId: release.Id});
          release.inprogress = false;
          release.timer = null;
        }
        this.makeAnimationAndSetReleaseData(result);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }


  deleteRelease(release: Release) {
    this.loading = true;
    this.releasesService.deleteRelease(release.Id)
      .then(() => {
        this.getAllReleases();
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  updateRelease(release: Release) {
    this.loading = true;
    this.releasesService.updateRelease(release)
      .then(updatedRelease => {
        const currentRelease = this.RELEASES.find(release => release.Id === updatedRelease.Id);
        Object.assign(currentRelease, updatedRelease);
        this.dataSource.data = this.sortReleases(this.RELEASES);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  // check is release ready to build
  verifyRelease(release: Release) {
    this.loading = true;
    this.releasesService.isReleaseReadyToBuild(release)
      .then(result => {
        const currentRelease = this.RELEASES.find(release => release.Id === result.Id);
        Object.assign(currentRelease, result);
        this.dataSource.data = this.sortReleases(this.RELEASES);
        if (result.PipelineErrors?.length > 0) {
          this.app.say("warn", `Release ID=${release.Id} is not ready.`)
        } else {
          this.app.say("primary", `Release ID=${result.Id} is ready.`)
        }
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  buildRelease(release: Release) {
    //this.loading = true;
    release.stateForAnimation = 'BUILDING';
    setTimeout(() => {
      release.State = 'BUILDING';
      release.inprogress = true;
      release.timer = '00:00';
      this.worker.postMessage({action: 'setBuildReleaseInterval', releaseId: release.Id});
    }, 250);
    this.releasesService.buildRelease(release, '')
      .then(result => {
        this.makeAnimationAndSetReleaseData(result);
        if (result.Version) {
          this.app.say("primary", `Release ${result.Version} pushed.`)
        }
      })
      .catch(e => console.log(e))
      .finally(() => {
        this.worker.postMessage({action: 'clearBuildReleaseInterval', releaseId: release.Id});
        this.loading = false;
        release.inprogress = false;
        release.timer = null;
      });

    /*   const dialogRef = this.dialog.open(PushDialogComponent, {
         width: '35%',
         panelClass: 'dialog',
         data: {
           JiraTaskUrl: release.Jira
         }
       });

       dialogRef.afterClosed().subscribe(success => {
         if (success) {
           const dialog = this.app.dialogue('Templates', 'not_started',
             'Write commit message for GitLab', null, null, {
               width: '30%',
               Theme: 'accent',
               Submit: 'Push'
             });
           dialog.componentInstance.FormGroup = this.app.formBuilder.group({
             Message: [null]
           });
           dialog.componentInstance.FormFields = [
             [
               {
                 type: 'input',
                 label: 'Commit Message',
                 control: 'Message'
               },
             ]
           ];

           dialog.afterClosed().subscribe(() => {
             if (dialog.componentInstance.Submit) {
               const message = dialog.componentInstance.FormGroup.value.Message;
               this.loading = true;
               this.releasesService.buildRelease(release, message)
                 .then(result => {
                   this.RELEASES = this.RELEASES.filter(x => x != release);
                   this.RELEASES.push(result);
                   this.dataSource.data = this.sortReleases(this.RELEASES);
                   this.app.say("primary", `Release ${result.Version} pushed.`)
                 })
                 .catch(e => console.log(e))
                 .finally(() => this.loading = false);
             }
           });
         }
       });*/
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
    if (release) {
      this.loading = true;
      this.releasesService.getReleaseDetails(release)
        .then(result => {
          Object.assign(release, result);
          this.dataSource.data = this.sortReleases(this.RELEASES);
        })
        .catch(e => console.log(e))
        .finally(() => this.loading = false);
    }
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

  showConflicts(release: Release) {
    this.app.dialogue('CodeMirror', 'launch', 'Release', 'Conflicts', null, {
      CodeMirror: JSON.stringify(release.Conflicts, null, 4),
      Language: 'json',
      width: '70%',
      height: '70%',
      Submit: 'OK'
    });
  }

  showPipelineErrors(release: Release) {
    this.app.dialogue('CodeMirror', 'launch', 'Release', 'Pipeline Errors', null, {
      CodeMirror: JSON.stringify(release.PipelineErrors, null, 4),
      Language: 'json',
      width: '70%',
      height: '70%',
      Submit: 'OK'
    });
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
          return 'none'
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
          return 'none'
      }
    }
  }

  canAction(action: Actions, release: Release) {
    switch (action) {
      case 'RELEASE.ADD' :
        return release.State == "DRAFT";
      case 'RELEASE.DELETE' :
        return release.State == "DRAFT";
      case 'RELEASE.CODE_REVIEW' :
        return release.State == "DRAFT" || release.State == "CODE_REVIEW";
      case 'RELEASE.STRUCTURE' :
        return release.State == "APPROVED" && release.Builded;
      case 'RELEASE.LOCK' :
        return release.State == "CODE_REVIEW" && !release.Conflicts
      case 'RELEASE.UNLOCK' :
        return release.State == "APPROVED" || release.State == "BUILDING";
      case 'RELEASE.UP' :
        let up = this.RELEASES.some(x => x.State == "APPROVED" && x.Version > release.Version);
        return release.State == "APPROVED" && up;
      case 'RELEASE.DOWN' :
        let down = this.RELEASES.some(x => x.State == "APPROVED" && x.Version < release.Version);
        return release.State == "APPROVED" && down;
      case 'RELEASE.JOIN' :
        return release.State == "RELEASED";
      case 'RELEASE.PUSH':
        //let push = this.RELEASES.some(x => x.State == "APPROVED" && x.Version < release.Version);
        return release.State == "APPROVED"; //&& !push;
      case 'RELEASE.GET_FILE' :
        return release.FileId != null;
      case 'RELEASE.MAKE_FILE' :
        return release.State == "APPROVED";
      case 'STAGE.ADD' :
        return release.State == "DRAFT";
      case 'STAGE.DELETE' :
        return release.State == "DRAFT";
      case 'SCRIPT.ADD' :
        return release.State == "DRAFT";
      case 'SCRIPT.EDIT' :
        return release.State == "DRAFT";
      case 'SCRIPT.VIEW' :
        return true;
      case 'SCRIPT.DELETE' :
        return release.State == "DRAFT";
      case 'STACK.ADD/EDIT' :
        return release.State == "DRAFT";
    }
  }

  getJiraTaskName(url: string) {
    return url.split(";").map(x => x.substring(x.length - 4));
  }

  makeAnimationAndSetReleaseData(updatedRelease: Release) {
    const currentRelease = this.RELEASES.find(release => release.Id === updatedRelease.Id);
    currentRelease.stateForAnimation = updatedRelease.State;
    setTimeout(() => {
      Object.assign(currentRelease, updatedRelease);
      this.dataSource.data = this.sortReleases(this.RELEASES);
    }, 250);
  }

  ngOnDestroy() {
    this.worker.terminate();
  }
}
