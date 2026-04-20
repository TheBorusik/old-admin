import {Component, Inject, OnInit} from '@angular/core';
import {CrudModel, CrudService, Property} from '../../../../../_services/crud/crud.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {getCRUDProperties, sortProperties} from '../helpers';
import {JsonEditorDialogComponent, JsonEditorDialogData} from './json-editor-dialog/json-editor-dialog.component';

export interface DialogData {
  action: string;
  crudModel: CrudModel;
  crudModelData: any;
}

@Component({
  selector: 'app-add-update-dialog',
  templateUrl: './add-update-delete-dialog.component.html',
  styleUrls: ['./add-update-delete-dialog.component.scss']
})
export class AddUpdateDeleteDialogComponent implements OnInit {
  pending: boolean;
  properties: Property[];

  constructor(
    public dialogRef: MatDialogRef<AddUpdateDeleteDialogComponent>,
    public dialog: MatDialog,
    public app: AppService,
    public crud: CrudService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {
    this.pending = false;
    this.properties = sortProperties(getCRUDProperties(data.crudModel));
  }

  ngOnInit(): void {
  }

  onToggle(name: string, value: boolean): void {
    this.setValue(name, value);
  }

  validateProperty = (property: Property) => {
    const value = this.getValue(property.Name);
    if (property.IsRequired || property.Name === 'Name') {
      return value != null;
    } else {
      return true;
    }
  };

  validateModel(success, error): void {
    const errors = this.getModel().Properties.reduce(
      (result, property) => this.validateProperty(property) ? result : [...result, property.Name], []);

    errors.length === 0 ? success() : error(errors);
  }

  deleteModel(): void {
    this.genericAction(this.crud.deleteModel(this.getAction(), this.getModel(), this.getModelData()));
  }

  updateModel(): void {
    this.validateModel(
      () => this.genericAction(this.crud.updateModel(this.getAction(), this.getModel(), this.getModelData())),
      this.onError);
  }

  addModel(): void {
    this.validateModel(
      () => this.genericAction(this.crud.addModel(this.getAction(), this.getModel(), this.getModelData())),
      this.onError);
  }


  onError = (errors) => {
    this.app.say('warn', `${errors.join(' , ')} is required`, 100, null, null, 'OK');
  };

  genericAction(action: Promise<any>): void {
    this.pending = true;
    action.then(_ => this.dialogRef.close())
      .catch(error => this.app.say('warn', error, 100, null, null, 'OK'))
      .finally(() => this.pending = false);
  }

  showJsonEditor(name: any, title: string, subtitle?: string): void {
    const dialogRef = this.dialog.open(JsonEditorDialogComponent, {
      width: '40%',
      height: '60%',
      panelClass: 'dialog',
      data: {
        readOnly: false,
        title,
        subtitle,
        value: this.getValue(name)
      } as JsonEditorDialogData
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result !== undefined) {
        this.setValue(name, result);
      }
    });
  }

  showFullJsonEditor(title: string, subtitle?: string): void {
    const dialogRef = this.dialog.open(JsonEditorDialogComponent, {
      width: '40%',
      height: '60%',
      panelClass: 'dialog',
      data: {
        readOnly: this.getAction() === 'Delete',
        title,
        subtitle,
        value: this.getModelDataToEdit()
      } as JsonEditorDialogData
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result !== undefined) {
        this.setModelData(result);
      }
    });
  }

  getModelDataToEdit(): any {
    const data = {...this.getModelData()};
    if (this.getModel().Identity && this.getAction() !== 'Delete') {
      delete data[this.getModel().KeyName];
    }
    return data;
  }

  getColumnSpan = (name: string): number => this.getValue(name)?.length > 50 ? 2 : 1;
  getModel = () => this.data.crudModel;
  getModelData = () => this.data.crudModelData;
  setModelData = (value: any) => this.data.crudModelData = value;
  getAction = () => this.data.action;
  getValue = (name: string) => this.data.crudModelData[name];
  setValue = (name: string, value: any) => this.data.crudModelData[name] = value;


}
