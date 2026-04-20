import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {AdapterInfo} from "../../../../../_services/admin-area/admin-area.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {Release} from "../releases.component";
import {ReleasesService} from "../../../../../_services/releases/releases.service";
import {SelectionModel} from "@angular/cdk/collections";


@Component({
  selector: 'app-add-restart-dialog',
  templateUrl: './add-restart-dialog.component.html',
  styleUrls: ['./add-restart-dialog.component.scss']
})
export class AddRestartDialogComponent implements OnInit {
  public pending: boolean;
  AdaptersSource: MatTableDataSource<AdapterInfo>
  ApplicationsSource: MatTableDataSource<AdapterInfo>

  dataColumns = ['select', 'AdapterType', 'ServiceName'];

  selectionAdapters: SelectionModel<any>;
  selectionApplications: SelectionModel<any>;
  showOnlySelectedAdapters: boolean;
  showOnlySelectedApplications: boolean;

  constructor(public dialogRef: MatDialogRef<AddRestartDialogComponent>,
              public app: AppService,
              public releaseService: ReleasesService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release, Adapters: AdapterInfo[], Applications: AdapterInfo[] }) {

    this.AdaptersSource = new MatTableDataSource<any>();
    this.ApplicationsSource = new MatTableDataSource<any>();
    this.showOnlySelectedAdapters = false;
    this.showOnlySelectedApplications = false;
    this.selectionAdapters = new SelectionModel<any>(true, []);
    this.selectionApplications = new SelectionModel<any>(true, []);

    this.AdaptersSource.filterPredicate = (data: any, filters: string) => {
      if (filters == 'selected') {
        return this.selectionAdapters.selected.some(x => x == data);
      }
      return Object.entries(data).some(value => value.toString().toLowerCase().includes(filters.toLowerCase()));
    };

    this.ApplicationsSource.filterPredicate = (data: any, filters: string) => {
      if (filters == 'selected') {
        return this.selectionApplications.selected.some(x => x == data);
      }
      return Object.entries(data).some(value => value.toString().toLowerCase().includes(filters.toLowerCase()));
    };
  }

  ngOnInit(): void {
    this.pending = true;
    this.releaseService.getServices()
      .then(result => {
        this.data.Adapters.forEach(selected => {
          const model = result.Adapters.filter(x => x.ServiceName == selected.ServiceName);
          this.selectionAdapters.select(model[0]);
        })
        this.data.Applications.forEach(selected => {
          const model = result.Applications.filter(x => x.ServiceName == selected.ServiceName);
          this.selectionApplications.select(model[0]);
        })
        this.AdaptersSource.data = result.Adapters;
        this.ApplicationsSource.data = result.Applications;
      })
      .finally(() => this.pending = false)
  }

  onSubmit() {
    this.dialogRef.close({
      Adapters: [...this.selectionAdapters.selected],
      Applications: [...this.selectionApplications.selected]
    });
  }

  isAllSelected(datasource: MatTableDataSource<any>, selection: SelectionModel<any>) {
    const numSelected = selection.selected.length;
    const numRows = datasource.filteredData.length;
    return numSelected === numRows;
  }

  toggleAllRows(datasource: MatTableDataSource<any>, selection: SelectionModel<any>) {
    if (this.isAllSelected(datasource, selection)) {
      selection.clear();
      return;
    }
    selection.select(...datasource.filteredData);
  }

  checkboxLabel(datasource: MatTableDataSource<any>, selection: SelectionModel<any>, row?: any): string {
    if (!row) {
      return `${this.isAllSelected(datasource, selection) ? 'deselect' : 'select'} all`;
    }
    return `${selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  showSelected = (datasource: MatTableDataSource<any>, filterValue: string, showOnlySelected) => {
    datasource.filter = showOnlySelected ? 'selected' : filterValue;
  };
}
