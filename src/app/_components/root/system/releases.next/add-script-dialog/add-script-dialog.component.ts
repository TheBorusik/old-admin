import {AfterViewInit, Component, EventEmitter, Inject, OnInit, ViewChild} from '@angular/core';
import {AppService} from "../../../../../_services/app/app.service";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {MatTableDataSource} from "@angular/material/table";
import {
  CustomTable,
  DatabaseSchema,
  ReleasesService,
  TableSchema
} from "../../../../../_services/releases/releases.service";
import {MatPaginator} from "@angular/material/paginator";
import {SelectionModel} from "@angular/cdk/collections";
import {FeeGroupRow} from "../../../finance/fees/clone-fee-dialog/feeGroup.row";
import {Script} from "../../../../../_services/admin-area/admin-area.service";
import {MonacoEditorComponent} from '@materia-ui/ngx-monaco-editor';
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";

export interface DialogData {
  Type: string;
  Models: any[],
  Database: string,
  Table: string,
  Included: object,
  CustomScript: string;
}

@Component({
  selector: 'app-add-script-dialog',
  templateUrl: './add-script-dialog.component.html',
  styleUrls: ['./add-script-dialog.component.scss']
})
export class AddScriptDialogComponent implements OnInit, AfterViewInit {

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'sql',
    readOnly: false
  };

  loading: boolean = true;
  databases: DatabaseSchema[];
  tables: TableSchema[];
  dataSource: MatTableDataSource<any>;
  displayedColumns: string[];
  columnsToDisplay: string[];

  selectedDatabase: DatabaseSchema;
  selectedTable: TableSchema;

  customTable = CustomTable;
  customScript: string;
  customScriptEditor: MonacoStandaloneCodeEditor;

  selection = new SelectionModel<any>(true, []);
  showOnlySelected: boolean;

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public dialogRef: MatDialogRef<AddScriptDialogComponent>,
    public app: AppService,
    public dialog: MatDialog,
    public releasesService: ReleasesService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'releases_next';
    this.dataSource = new MatTableDataSource<any>();
    this.displayedColumns = [];
    this.columnsToDisplay = [];
    this.showOnlySelected = false;

    this.dataSource.filterPredicate = (data: any, filters: string) => {
      if (filters == 'selected') {
        return this.selection.selected.some(x => x == data);
      }
      return Object.entries(data).some(value => value.toString().toLowerCase().includes(filters.toLowerCase()));
    };
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.loadDatabases();
        clearInterval(interval);
      }
    }, 100);
    this.dataSource.paginator = this.paginator;
  }

  loadDatabases() {
    this.loading = true;
    this.databases = null;
    this.tables = null;
    this.selection.clear();
    this.releasesService.getDatabases()
      .then(models => {
        this.databases = models;
        if (this.data.Type == 'EDIT') {
          this.selectedDatabase = this.databases.find(x => x.Name == this.data.Database);
          this.tables = [...this.selectedDatabase.Tables, CustomTable];
          this.selectedTable = this.tables.find(x => x.Name == this.data.Table);
          this.showOnlySelected = true;
          if (this.data.Table == CustomTable.Name) {
            this.customScript = this.data.CustomScript
          } else {
            this.releasesService.getModels(this.selectedTable)
              .then(models => {
                let model = models[0];
                this.displayedColumns = Object.keys(model);
                this.columnsToDisplay = ['select', ...Object.keys(model)];
                this.data.Models.forEach(selected => {
                  const model = this.selectedTable.Columns.reduce((result, column) => {
                    return result.filter(x => x[column.Property] == selected[column.Property]);
                  }, models)
                  if (model.length == 1) {
                    this.selection.select(model[0]);
                  } else {
                    this.app.log('warn', 'не соотвествие моделей сохранненых , с моделями полученными');
                  }
                })
                this.dataSource.data = models;
                this.applySearchFilter('');
              })
              .catch(e => console.log(e))
          }
        }
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }


  onSelectDatabase(model: DatabaseSchema): void {
    this.selectedDatabase = model;
    this.selectedTable = null;
    this.tables = [...model.Tables,CustomTable].filter(table => !((this.data.Included[model.Name] || []).some(name => table.Name == name)));
    this.selection.clear();
  }

  onSelectTable(model: TableSchema): void {
    if (model != CustomTable) {
      this.selectedTable = model;
      this.loading = true;
      this.dataSource.data = [];
      this.selection.clear();
      this.customScriptEditor = null;
      this.releasesService.getModels(model)
        .then(models => {
          let model = models[0];
          this.displayedColumns = Object.keys(model);
          this.columnsToDisplay = ['select', ...Object.keys(model)];
          this.dataSource.data = models;
        })
        .catch(e => console.log(e))
        .finally(() => this.loading = false);
    } else {
      this.selectedTable = model;
      this.selection.clear();
    }
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.filteredData.length;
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

  showSelected = (filterValue: string) => {
    this.showOnlySelected = !this.showOnlySelected;
    this.dataSource.filter = this.showOnlySelected ? 'selected' : filterValue;
  };

  applySearchFilter(filterValue: string): void {
    this.dataSource.filter = this.showOnlySelected ? 'selected' : filterValue;
    this.dataSource.paginator.firstPage();
  }

  showScript() {
    this.loading = true;
    this.releasesService.getScript(this.selectedDatabase.Name, this.selectedTable, this.selection.selected)
      .then(script => {
        const dialog = this.app.dialogue('CodeMirror', 'launch',
          this.getScriptName(), 'Value', null, {
            CodeMirror: script,
            Language: 'sql',
            width: '70%',
            height: '70%',
            Submit: 'Save'
          });

        dialog.afterClosed().subscribe(() => {
        });
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  addScript() {
    this.releasesService.getScript(this.selectedDatabase.Name, this.selectedTable, this.selection.selected)
      .then(script => {
        this.dialogRef.close({
          Database: this.selectedDatabase.Name,
          Table: this.selectedTable.Name,
          Model: this.selectedTable.Model,
          Models: this.selection.selected,
          Script: script
        });
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  addCustomScript() {
    this.dialogRef.close({
      Database: this.selectedDatabase.Name,
      Table: this.selectedTable.Name,
      Model: this.selectedTable.Model,
      Models: this.selection.selected,
      Script: this.customScript
    });
  }


  getScriptName() {
    return ""
  }

  onInit(editor: MonacoStandaloneCodeEditor) {
    this.customScriptEditor = editor;
  }

}
