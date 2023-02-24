import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {AdapterInfo, AdminAreaService} from "../../../../../_services/admin-area/admin-area.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {Release} from "../releases.next.component";
import {ReleasesService} from "../../../../../_services/releases/releases.service";

@Component({
  selector: 'app-add-system-dialog',
  templateUrl: './add-system-dialog.component.html',
  styleUrls: ['./add-system-dialog.component.scss']
})
export class AddSystemDialogComponent implements OnInit {
  public pending: boolean;
  public dataSource: MatTableDataSource<any>;

  AdaptersSource: MatTableDataSource<AdapterInfo>
  ApplicationsSource: MatTableDataSource<AdapterInfo>

  dataColumns = ['AdapterType', 'ServiceName', 'ImageName', 'LastImageTag', 'ImageTag'];

  constructor(public dialogRef: MatDialogRef<AddSystemDialogComponent>,
              public app: AppService,
              public releaseService: ReleasesService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release, Adapters: AdapterInfo[], Applications: AdapterInfo[] }) {

    this.AdaptersSource = new MatTableDataSource<any>();
    this.ApplicationsSource = new MatTableDataSource<any>();
  }

  ngOnInit(): void {
    if (this.data.Adapters.length == 0 && this.data.Applications.length == 0) {
      this.pending = true;
      this.releaseService.getSystem()
        .then(result => {
          this.AdaptersSource.data = result.Adapters;
          this.ApplicationsSource.data = result.Applications;
        })
        .finally(() => this.pending = false)
    } else {
      this.AdaptersSource.data = this.data.Adapters;
      this.ApplicationsSource.data = this.data.Applications;
    }
  }

  onSubmit() {
    this.dialogRef.close({Adapters: this.AdaptersSource.data, Applications: this.ApplicationsSource.data});
    // this.releaseService.updateReleaseConfigurations(this.data.Release.Version, this.AdaptersSource.data, this.ApplicationsSource.data).then(result => {
    //   this.dialogRef.close(true);
    // })
    //   .finally(() => {
    //     this.pending = false;
    //   })
  }
}
