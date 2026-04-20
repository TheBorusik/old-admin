import {AfterViewInit, Component, Inject, OnInit, ViewChild} from '@angular/core';
import {WfmService} from '../../../../../_services/wfm/wfm.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {CatalogTree} from '../../../../../_services/auth-adapter/auth-adapter.service';
import {
  JsonEditorDialogComponent,
  JsonEditorDialogData
} from '../../../crud/generic-editor/add-update-delete-dialog/json-editor-dialog/json-editor-dialog.component';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';

export interface DialogData {
  catalog: CatalogTree;
}

@Component({
  selector: 'app-add-catalog-content-dialog',
  templateUrl: './add-catalog-content-dialog.component.html',
  styleUrls: ['./add-catalog-content-dialog.component.scss']
})
export class AddCatalogContentDialogComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;
  model: string;
  contentKey: string;
  contentType: string;
  Submit: boolean;
  displayedColumns: string[];
  columnsToDisplay: string[];
  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);

  constructor(
    private WFM: WfmService,
    public dialogRef: MatDialogRef<AddCatalogContentDialogComponent>,
    public dialog: MatDialog,
    public app: AppService,
    public crud: CrudService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  ngOnInit(): void {

  }

  submit() {
    if (this.selection.selected.length > 0 && this.model && this.contentKey && this.contentType) {

      const models = this.selection.selected.map(model => {
        const contentId = model[this.contentKey];
        const catalogId = this.data.catalog.CatalogId;
        return ({
          Model: this.model,
          Title: contentId,
          CatalogId: catalogId,
          ContentId: contentId
        });
      });
      this.dialogRef.close({Submit: true, Models: models});
    } else {
      this.dialogRef.close({Submit: false});
    }
  }

  getProcesses() {
    this.WFM.getWfmProcesses().then(processes => {
      const first = processes[0];
      this.displayedColumns = [...Object.keys(first)];
      this.columnsToDisplay = ['select', ...this.displayedColumns.slice()];

      this.dataSource.data = processes;

      console.log(processes);
    });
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
    this.selection.select(...this.dataSource.filteredData);
  }

  checkboxLabel(row?: any): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  showJsonEditor(value: any, name: any, title: string, subtitle?: string): void {
    const dialogRef = this.dialog.open(JsonEditorDialogComponent, {
      width: '40%',
      height: '60%',
      panelClass: 'dialog',
      data: {
        readOnly: true,
        title,
        subtitle,
        value: value
      } as JsonEditorDialogData
    });
    dialogRef.afterClosed().subscribe(result => {

    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.dataSource.paginator.firstPage();
  }


  getType = (obj: any) => {
    return typeof obj;
  }

}
