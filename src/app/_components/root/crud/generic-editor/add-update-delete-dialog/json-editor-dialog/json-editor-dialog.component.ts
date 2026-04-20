import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../../_services/app/app.service';
import {CrudService} from '../../../../../../_services/crud/crud.service';

export interface JsonEditorDialogData {
  readOnly: boolean;
  value: object;
  title: string;
  subtitle?: string;
}

@Component({
  selector: 'app-json-editor-dialog',
  templateUrl: './json-editor-dialog.component.html',
  styleUrls: ['./json-editor-dialog.component.scss']
})
export class JsonEditorDialogComponent implements OnInit {
  json: any;
  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: false
  };

  constructor(
    public dialogRef: MatDialogRef<JsonEditorDialogComponent>,
    public app: AppService,
    public crud: CrudService,
    @Inject(MAT_DIALOG_DATA) public data: JsonEditorDialogData) {
    this.monacoOption.readOnly = data.readOnly;
    this.json = typeof data.value === 'string' ? data.value : JSON.stringify(data.value, (key: string, value: any) => {
      return value;
    }, 2);
  }

  ngOnInit(): void {
  }

  onClose(): void {
    try {
      this.dialogRef.close(JSON.parse(this.json));
    } catch {
      this.app.say('warn', 'JSON not valid!', 100, null, null, 'OK');
    }
  }

}
