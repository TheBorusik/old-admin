import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from "../../../../_services/app/app.service";
import {MatDialog} from "@angular/material/dialog";
import {AddScriptDialogComponent} from "./add-script-dialog/add-script-dialog.component";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {animate, state, style, transition, trigger} from "@angular/animations";
import {CustomTable, ReleasesService, TableSchema} from "../../../../_services/releases/releases.service";
import {Validators} from "@angular/forms";
import {ReleasesSystemDialogComponent} from "../releases/releases.system.dialog/releases.system.dialog.component";
import {AddSystemDialogComponent} from "./add-system-dialog/add-system-dialog.component";
import {getScriptNameInternal} from "../releases/releases.metadata.dialog/releases.metadata.dialog.component";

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
  Applications: SystemConfig[]
  Adapters: SystemConfig[]
}


export type RestartStage = {
  Type: 'RESTART';
  Order: number;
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
  Table: string;
  Models: any[],
  Script: string
}


export type ReleaseStates = 'UNLOCKED' | 'LOCKED' | 'PUSHED'
export type Actions =
  'RELEASE.ADD' |
  'RELEASE.DELETE' |
  'RELEASE.LOCK' |
  'RELEASE.UNLOCK' |
  'RELEASE.UP' |
  'RELEASE.DOWN' |
  'RELEASE.PUSH' |
  'RELEASE.GET_FILE' |
  'STAGE.ADD' |
  'STAGE.DELETE' |
  'SCRIPT.ADD' |
  'SCRIPT.EDIT' |
  'SCRIPT.DELETE' |
  'STACK.ADD/EDIT'

export interface Release {
  Id: number;
  Version: number;
  BaseVersion: number;
  CreatedAt: string;
  ConfirmedAt: string;
  State: ReleaseStates;
  Conflicts: object;
  ReleaseData: ReleaseData;
  BaseReleaseData: BaseReleaseData;
}

@Component({
  selector: 'app-releases.next',
  templateUrl: './releases.next.component.html',
  styleUrls: ['./releases.next.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class ReleasesNextComponent implements OnInit, AfterViewInit {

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

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(public app: AppService, public dialog: MatDialog, public releasesService: ReleasesService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases_next';
    this.dataSource = new MatTableDataSource<Release>();
    this.releaseColumns = ['Id', 'State', 'Version', 'BaseVersion', 'CreatedAt', 'ConfirmedAt', 'Jira', 'Conflicts', 'Action'];
    this.stageColumns = ['Order', 'Type', 'Action'];
    this.itemColumns = ['Order', 'Database', 'Table', 'Model', 'Info', 'Action'];
    this.systemColumns = ['AdapterType', 'ServiceName', 'ImageName', 'LastImageTag', 'ImageTag'];
    this.modelsColumns = [];
    this.RELEASES = [];
  }

  ngOnInit(): void {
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

  getAllReleases() {
    this.loading = true;
    this.releasesService.getReleases()
      .then(releases => {
        this.dataSource.data = this.sortReleases(releases);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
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
          pattern: 'https://jira.bropay.ru/browse/BROPAY-(\\d{4})',
          patternMessage: 'Шаблон -> https://jira.bropay.ru/browse/BROPAY-NNNN'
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

  lockRelease(release: Release) {
    this.loading = true;
    this.releasesService.lockRelease(release)
      .then(result => {
        this.RELEASES = this.RELEASES.filter(x => x != release);
        this.RELEASES.push(result);
        this.dataSource.data = this.sortReleases(this.RELEASES);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
    ;
  }

  unlockRelease(release: Release) {
    this.loading = true;
    this.releasesService.unlockRelease(release)
      .then(_ => {
        this.getAllReleases();
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
    ;
  }


  deleteRelease(release: Release) {
    this.loading = true;
    this.releasesService.deleteRelease(release)
      .then(_ => {
        this.RELEASES = this.RELEASES.filter(x => x != release);
        this.dataSource.data = this.sortReleases(this.RELEASES);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
    ;
  }

  updateRelease(release: Release) {
    this.loading = true;
    this.releasesService.updateRelease(release)
      .then(_ => {
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
    ;
  }

  getReleaseFile(release: Release) {
    this.loading = true;
    this.releasesService.getReleaseFile(release)
      .then(fileId => {
        const link = document.createElement('a');
        link.href = `/files/${fileId}`;
        link.target = '_blank';
        link.click();
        document.removeChild(link);
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
    ;
  }


  expandStageItem(stageItem: Script) {
    this.expandedStageItem = stageItem;
    if (stageItem && stageItem.Table != CustomTable.Name) {
      this.modelsColumns = Object.keys(stageItem.Models[0]);
    }
  }


  expandStage(stage: StageType) {
    this.expandedStage = stage;
  }

  expandRelease(release: Release) {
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
              Adapters: [],
              Applications: []
            })
            break;
          }
          case 'RESTART' : {
            stages.push({
              Order: stages.length + 1,
              Type: type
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
      (result[item.Database] || (result[item.Database] = [])).push(item.Table);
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
      let scripts = [...stage.Scripts];
      result.Order = stage.Scripts.length + 1;
      scripts.push(result);
      stage.Scripts = scripts;
      this.updateRelease(release);

    });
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
    const scripts = stage.Scripts.filter(x => !(x.Table == item.Table && x.Database == item.Database));
    stage.Scripts = scripts.map(x => {
      if (x.Order > item.Order) {
        x.Order = x.Order - 1;
      }
      return x;
    })
    this.updateRelease(release);
  }

  hasSystem(release: Release, stage: StackStage) {
    return stage.Adapters.length > 0 || stage.Applications.length > 0;
  }

  editSystem(release: Release, stage: StackStage) {
    const dialogRef = this.dialog.open(AddSystemDialogComponent, {
      width: '60%',
      panelClass: 'dialog',
      data: {Release: release, Adapters: stage.Adapters, Applications: stage.Applications}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        stage.Adapters = result.Adapters;
        stage.Applications = result.Applications;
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


  getJiraTaskName(url: string) {
    const skipIndex = url.indexOf('BROPAY');
    return url.substring(skipIndex);
  }

  getScriptColor(name: string) {
    switch (name) {
      case 'observer':
        return 'peru';
      case 'auth':
        return 'brown';
      case 'backpay':
        return '#1C5E2E';
      case 'wfmconfig':
        return '#07548e';
      default:
        return 'none'
    }
  }

  getStageColor(name: string) {
    switch (name) {
      case 'SCRIPT':
        return '#569CD6';
      case 'STACK':
        return 'darkslateblue';
      case 'RESTART':
        return 'forestgreen';

      default:
        return 'none'
    }
  }

  getReleaseColor(release: Release) {
    switch (release.State) {
      case 'UNLOCKED':
        return '';
      case 'LOCKED':
        return '#195c874a'
      case 'PUSHED':
        return '#19877c4a';
      default:
        return 'none'
    }
  }

  canAction(action: Actions, release: Release) {
    switch (action) {
      case 'RELEASE.ADD' :
        return release.State == "UNLOCKED";
      case 'RELEASE.DELETE' :
        return release.State == "UNLOCKED";
      case 'RELEASE.LOCK' :
        return release.State == "UNLOCKED";
      case 'RELEASE.UNLOCK' :
        return release.State == "LOCKED";
      case 'RELEASE.UP' :
        let up = this.RELEASES.some(x => x.State == "LOCKED" && x.Version > release.Version);
        return release.State == "LOCKED" && up;
      case 'RELEASE.DOWN' :
        let down = this.RELEASES.some(x => x.State == "LOCKED" && x.Version < release.Version);
        return release.State == "LOCKED" && down;
      case 'RELEASE.PUSH' :
        let push = this.RELEASES.some(x => x.State == "LOCKED" && x.Version < release.Version);
        return release.State == "LOCKED" && !push;
      case 'RELEASE.GET_FILE' :
        return release.State == "LOCKED" || 'PUSHED';
      case 'STAGE.ADD' :
        return release.State == "UNLOCKED";
      case 'STAGE.DELETE' :
        return release.State == "UNLOCKED";
      case 'SCRIPT.ADD' :
        return release.State == "UNLOCKED";
      case 'SCRIPT.EDIT' :
        return release.State == "UNLOCKED";
      case 'SCRIPT.DELETE' :
        return release.State == "UNLOCKED";
      case 'STACK.ADD/EDIT' :
        return release.State == "UNLOCKED";
    }
  }

}
