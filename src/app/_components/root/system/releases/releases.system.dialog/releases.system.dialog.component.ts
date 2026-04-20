import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdapterInfo, AdminAreaService, Release} from '../../../../../_services/admin-area/admin-area.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';


@Component({
  selector: 'app-releases.system.dialog',
  templateUrl: './releases.system.dialog.component.html',
  styleUrls: ['./releases.system.dialog.component.scss']
})
export class ReleasesSystemDialogComponent implements OnInit {

  public pending: boolean;
  public dataSource: MatTableDataSource<any>;

  AdaptersSource: MatTableDataSource<AdapterInfo>
  ApplicationsSource: MatTableDataSource<AdapterInfo>

  dataColumns = ['AdapterType', 'ServiceName', 'ImageName', 'LastImageTag', 'ImageTag'];

  constructor(public dialogRef: MatDialogRef<ReleasesSystemDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release }) {

    this.AdaptersSource = new MatTableDataSource<any>();
    this.ApplicationsSource = new MatTableDataSource<any>();
  }

  ngOnInit(): void {
    this.pending = true;
    this.admin.getReleaseConfigurationsRelatedData(this.data.Release.Version)
      .then(result => {
        this.AdaptersSource.data = result.Adapters;
        this.ApplicationsSource.data = result.Applications;
      })
      .finally(() => this.pending = false)
  }

  onSubmit() {
    this.pending = true;
    this.admin.updateReleaseConfigurations(this.data.Release.Version, this.AdaptersSource.data, this.ApplicationsSource.data).then(result => {
      this.dialogRef.close(true);
    })
      .finally(() => {
        this.pending = false;
      })
  }
}
