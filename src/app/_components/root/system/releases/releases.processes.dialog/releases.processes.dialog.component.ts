import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {AdminAreaService, Release} from "../../../../../_services/admin-area/admin-area.service";
import {MatTableDataSource} from "@angular/material/table";

@Component({
  selector: 'app-releases.processes.dialog',
  templateUrl: './releases.processes.dialog.component.html',
  styleUrls: ['./releases.processes.dialog.component.scss']
})
export class ReleasesProcessesDialogComponent implements OnInit {

  pending: boolean;

  Included: MatTableDataSource<any>;
  ManualIncluded: MatTableDataSource<any>;
  NotIncluded: MatTableDataSource<any>;
  NotConfirmed: MatTableDataSource<any>;
  NotReleased: MatTableDataSource<any>;
  ReleasedDisabled: MatTableDataSource<any>;
  Disabled: MatTableDataSource<any>;
  Other: MatTableDataSource<any>;

  constructor(public dialogRef: MatDialogRef<ReleasesProcessesDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release }) {
    this.Included = new MatTableDataSource<any>();
    this.ManualIncluded = new MatTableDataSource<any>();
    this.NotIncluded = new MatTableDataSource<any>();
    this.NotConfirmed = new MatTableDataSource<any>();
    this.NotReleased = new MatTableDataSource<any>();
    this.ReleasedDisabled = new MatTableDataSource<any>();
    this.Disabled = new MatTableDataSource<any>();
    this.Other = new MatTableDataSource<any>();
  }

  ngOnInit(): void {
    this.pending = true;
    this.admin.getReleaseProcessesRelatedData(this.data.Release.Version).then(result => {
      this.Included.data = result.Included;
      this.ManualIncluded.data = result.ManualIncluded;
      this.NotIncluded.data = result.NotIncluded;
      this.NotConfirmed.data = result.NotConfirmed.concat(result.NotConfirmedUnlocked);
      this.NotReleased.data = result.NotReleased;
      this.ReleasedDisabled.data = result.ReleasedDisabled;
      this.Disabled.data = result.Disabled;
      this.Other.data = result.Other;
    }).finally(() => {
      this.pending = false
    })
  }

  onSubmit() {
    this.pending = true;
    this.admin.updateReleaseProcesses(this.data.Release.Version, this.ManualIncluded.data)
      .then(_ => {
        this.dialogRef.close(true);
      }).finally(() => {
      this.pending = false;
    })
  }

  removeProcess(process: any) {
    this.ManualIncluded.data = this.ManualIncluded.data.filter(x => x.Name != process.Name);
    const arr = [...this.NotIncluded.data];
    arr.unshift(process);
    this.NotIncluded.data = arr;
  }

  addProcess(process: any) {
    this.NotIncluded.data = this.NotIncluded.data.filter(x => x.Name != process.Name);
    const arr = [...this.ManualIncluded.data];
    arr.unshift(process);
    this.ManualIncluded.data = arr;
  }
}
