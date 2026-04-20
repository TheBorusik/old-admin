import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {AdapterInfo} from "../../../../../_services/admin-area/admin-area.service";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {ReleasesService} from "../../../../../_services/releases/releases.service";
import {Release} from "../releases.component";
import {SelectionModel} from "@angular/cdk/collections";

export interface Repository {
  Id: number;
  Path: number;
  Name: number;
  Namespace: string;
  Description: string;
  Branches: RepositoryBranch[]
  Service: AdapterInfo
}

export interface RepositoryBranch {
  Name: number;
  Url: string;
  Commit: RepositoryBranchCommit;
}

export interface RepositoryBranchCommit {
  Id: string;
  Url: number;
  Title: number;
  Message: string;
}

export interface Service {
  Service: AdapterInfo,
  Branch: RepositoryBranch
}

export interface DialogData {
}

@Component({
  selector: 'app-join-releases-dialog',
  templateUrl: './join-releases-dialog.component.html',
  styleUrls: ['./join-releases-dialog.component.scss']
})

export class JoinReleasesDialogComponent implements OnInit {
  public pending: boolean;
  dataSource: MatTableDataSource<Release>
  dataColumns = ['select', 'Id', 'Build', 'Jira', 'CreatedBy'];
  selection: SelectionModel<Release>;

  constructor(public dialogRef: MatDialogRef<JoinReleasesDialogComponent>,
              public app: AppService,
              public dialog: MatDialog,
              public releaseService: ReleasesService,
              @Inject(MAT_DIALOG_DATA)
              public data: DialogData
  ) {
    this.dataSource = new MatTableDataSource();
    this.selection = new SelectionModel<Release>(true, []);
  }

  ngOnInit(): void {
    this.pending = true;
    this.releaseService.getJoinRelatedData()
      .then(releases => {
        this.dataSource.data = releases;
      })
      .finally(() => this.pending = false)
  }

  onSubmit() {
    this.dialogRef.close({
      Releases: [...this.selection.selected]
    });
  }

  getJiraTaskName(url: string) {
    return url.split(";").map(x => x.substring(x.length - 4));
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;

    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();

      return;
    }

    this.selection.select(...this.dataSource.data);
  }

  checkboxLabel(row?: Release): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }

    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.Id}`;
  }
}
