import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {ReleasesService} from "../../../../../_services/releases/releases.service";
import {MatPaginator} from "@angular/material/paginator";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {MatTableDataSource} from "@angular/material/table";

export interface DialogData {
  JiraTaskUrl: string;
}

@Component({
  selector: 'app-push-dialog',
  templateUrl: './push-dialog.component.html',
  styleUrls: ['./push-dialog.component.scss']
})
export class PushDialogComponent implements OnInit {

  loading: boolean = true;
  dataSource: MatTableDataSource<any>;
  displayedColumns: string[];

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public dialogRef: MatDialogRef<PushDialogComponent>,
    public app: AppService,
    public dialog: MatDialog,
    public releasesService: ReleasesService) {

    this.displayedColumns = ['User', 'Time']
    this.dataSource = new MatTableDataSource<any>();
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.loadTimespents();
        clearInterval(interval);
      }
    }, 100);
    this.dataSource.paginator = this.paginator;
  }

  loadTimespents() {
    this.loading = true;
    const task = this.data.JiraTaskUrl.substring(this.data.JiraTaskUrl.length - 11);
    this.releasesService.getTaskTimespents(task)
      .then(timespents => {
        this.dataSource.data = timespents;
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  pushRelease() {
  }
}
