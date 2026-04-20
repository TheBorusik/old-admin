import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {CrudModel, CrudService, Property} from '../../../../_services/crud/crud.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {MatDialog} from '@angular/material/dialog';
import {getCRUDProperties, sortCrudModels} from './helpers';
import {AddUpdateDeleteDialogComponent} from './add-update-delete-dialog/add-update-delete-dialog.component';

@Component({
  selector: 'app-generic-editor',
  templateUrl: './generic-editor.component.html',
  styleUrls: ['./generic-editor.component.scss']
})
export class GenericEditorComponent implements OnInit, AfterViewInit {

  crudModels: CrudModel[];
  crudModel: CrudModel;
  properties: Property[];
  loading: boolean;
  message: string;
  dataSource: MatTableDataSource<any>;
  columns: string[];

  @ViewChild('paginator', {static: false}) paginator: MatPaginator;

  constructor(public app: AppService, public dialog: MatDialog, public crud: CrudService) {
    this.app.MenuActive = 'crud';
    this.app.MenuActiveItem = 'generic-editor';
    this.crudModels = new Array<CrudModel>();
    this.crudModel = null;
    this.columns = new Array<string>();
    this.loading = true;
    this.message = null;
    this.dataSource = new MatTableDataSource<any>([]);
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.loadModels();
        clearInterval(interval);
      }
    }, 100);
    this.dataSource.paginator = this.paginator;
  }

  onSelectCrudModel(model: CrudModel): void {
    this.columns = [model.KeyName];
    if (model.Type == 'History') {
      this.columns.push('Name');
    }
    this.properties = getCRUDProperties(model);
    this.columns = this.columns.concat(model.Properties.map(p => p.Name)).concat(['Action']);
    this.crudModel = model;
    this.getModelData();
  }

  updateConfigTable(): void {
    this.crud.updateConfigTable(this.crudModel, this.dataSource.data)
      .then(() => {
        this.app.say('primary', `Adapter config for ${this.crudModel.Name} updated`, 100, null, null, 'OK');
      })
      .catch(e => console.log(e));
  }

  getModelData(): void {
    this.message = `Getting ${this.crudModel.Name}...`;
    this.crud.getModelData(this.crudModel)
      .then(models => this.dataSource.data = models)
      .catch(e => console.log(e))
      .finally(() => this.message = null);
  }

  loadModels(): void {
    this.loading = true;
    this.crudModel = null;
    this.dataSource.data = [];
    this.crud.getCrudModels()
      .then(models => this.crudModels = models.sort(sortCrudModels))
      .catch(e => console.log(e))
      .finally(() => this.loading = false);
  }

  canDelete(): boolean {
    return this.crudModel?.Handlers.some(x => x === 'Delete');
  }

  showDialog(action: string, model?: CrudModel): void {
    const dialogRef = this.dialog.open(AddUpdateDeleteDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {
        action,
        crudModel: this.crudModel,
        crudModelData: this.getObjectFromProperties(model)
      }
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.getModelData();
    });
  }

  copyToClipboard(): void {
    const data = JSON.stringify(this.dataSource.data);
    navigator.clipboard.writeText(data).then(() => {
      this.app.say('primary', `Copied ${this.dataSource.data.length} ${this.crudModel.Name} records to clipboard`, 100, null, null, 'OK');
    }, (_) => {
      this.app.say('warn', `Failed to copy to clipboard`, 100, null, null, 'OK');
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.dataSource.paginator.firstPage();
  }

  toJson = (value: any): string => JSON.stringify(value, null, 2);


  getObjectFromProperties = (model = {}): object => ({
    ...this.properties.reduce((obj, property) => ({
      ...obj,
      [property.Name]: model[property.Name] ?? null
    }), {}),
    [this.crudModel.KeyName]: model[this.crudModel.KeyName]
  });
}

