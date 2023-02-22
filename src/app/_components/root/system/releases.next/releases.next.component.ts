import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from "../../../../_services/app/app.service";
import {MatDialog} from "@angular/material/dialog";
import {AddDialogComponent} from "./add-dialog/add-dialog.component";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {animate, state, style, transition, trigger} from "@angular/animations";
import {ReleasesService, TableSchema} from "../../../../_services/releases/releases.service";

export interface ReleaseData {
  Stages: Stage[];
}

export interface Stage {
  Order: number;
  Type: string;
  Items: StageItem[]
}

export interface StageItem {
  Database: string;
  Table: string;
  Models: any[],
  Script: string
}

export interface Release {
  Id: number;
  Version: string;
  BaseVersion: string;
  CreatedAt: string;
  ConfirmedAt: string;
  State: string;
  ReleaseData: ReleaseData;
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
  expandedStage: Stage;
  expandedStageItem: StageItem;
  releaseColumns: string[];
  stageColumns: string[];
  itemColumns: string[];
  modelsColumns: string[];

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(public app: AppService, public dialog: MatDialog, public releasesService: ReleasesService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases_next';
    this.dataSource = new MatTableDataSource<Release>();
    this.releaseColumns = ['Id', 'State', 'Version', 'BaseVersion', 'CreatedAt', 'ConfirmedAt', 'Action'];
    this.stageColumns = ['Order', 'Type', 'Action'];
    this.itemColumns = ['Order', 'Database', 'Table', 'Model', 'Info', 'Action'];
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

  getAllReleases() {
    this.loading = true;
    this.releasesService.getReleases()
      .then(releases => {
        this.RELEASES = releases;
        this.dataSource.data = this.RELEASES;
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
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


  addStage(release: Release) {
    let stages = [...release.ReleaseData.Stages];
    stages.push({
      Order: stages.length + 1,
      Type: 'SCRIPT',
      Items: []
    })
    release.ReleaseData.Stages = stages;
    this.updateRelease(release);
  }


  deleteStage(release: Release, stage: Stage) {
    let stages = [...release.ReleaseData.Stages];
    release.ReleaseData.Stages = stages.filter(x => x != stage);
    this.updateRelease(release);
  }

  expandStageItem(stageItem: StageItem) {
    this.expandedStageItem = stageItem;
    this.modelsColumns = Object.keys(stageItem.Models[0]);
  }


  expandStage(stage: Stage) {
    this.expandedStage = stage;
  }

  expandRelease(release: Release) {
    this.expandedRelease = release;
  }

  addScript(release: Release, stage: Stage) {
    const dialogRef = this.dialog.open(AddDialogComponent, {
      width: '80%',
      height: '90%',
      panelClass: 'dialog',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      let items = [...stage.Items];
      result.Order = stage.Items.length + 1;
      items.push(result);
      stage.Items = items;
      this.updateRelease(release);

    });
  }

  editScript(release: Release, stage: Stage, item: StageItem) {
    // const dialogRef = this.dialog.open(AddDialogComponent, {
    //   width: '80%',
    //   height: '90%',
    //   panelClass: 'dialog',
    //   data: {
    //     Type: 'EDIT',
    //     Database: item.Database,
    //     Table: item.Table,
    //     Models: item.Models
    //   }
    // });
    //
    // dialogRef.afterClosed().subscribe(result => {
    //   // let items = [...stage.Items];
    //   // items.push(result);
    //   item = result
    //   // stage.Items = items;
    //   // this.updateRelease(release);
    //
    // });

  }

  deleteScript(release: Release, stage: Stage, item: StageItem) {
    stage.Items = [...stage.Items.filter(x => !(x.Table == item.Table && x.Database == item.Database))];
    this.updateRelease(release);
  }

  showDialog(): void {
    const dialogRef = this.dialog.open(AddDialogComponent, {
      width: '80%',
      height: '90%',
      panelClass: 'dialog',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {

    });
  }


}
