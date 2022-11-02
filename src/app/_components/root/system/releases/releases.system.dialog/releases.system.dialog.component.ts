import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {AdapterInfo, AdminAreaService, Script} from "../../../../../_services/admin-area/admin-area.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";

export interface ReleasesSystemDialogComponentData {
  Enabled: boolean;
  Adapters: AdapterInfo[],
  Applications: AdapterInfo[],
}


@Component({
  selector: 'app-releases.system.dialog',
  templateUrl: './releases.system.dialog.component.html',
  styleUrls: ['./releases.system.dialog.component.scss']
})
export class ReleasesSystemDialogComponent implements OnInit {

  public pending: boolean;
  public dataSource: MatTableDataSource<any>

  dataColumns = ['AdapterType', 'ServiceName', 'ImageName', 'ImageTag'];

  constructor(public dialogRef: MatDialogRef<ReleasesSystemDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: ReleasesSystemDialogComponentData) {

    this.dataSource = new MatTableDataSource<any>(data.Adapters);
  }

  ngOnInit(): void {

  }

  changeTab(event) {
    this.dataSource.data = this.data[event.tab.textLabel];
  }

  onSubmit() {
    this.dialogRef.close({...this.data, ...{Adapters: this.dataSource.data}});
  }

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {
    dataSource.filterPredicate =
      (data: any, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any>Object).values(data);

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
