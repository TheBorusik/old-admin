import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {CodeModel, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {FormBuilder} from "@angular/forms";
import {MatSelectionListChange} from "@angular/material/list";
import {EditModelDialogComponentData} from "../edit-model-dialog/edit-model-dialog.component";


export interface EditClassDialogComponentData {
  Name: string;
  NewProperty: string;
}

@Component({
  selector: 'app-edit-class-dialog',
  templateUrl: './edit-class-dialog.component.html',
  styleUrls: ['./edit-class-dialog.component.scss']
})
export class EditClassDialogComponent {

  Model: CodeModel;

  constructor(public dialogRef: MatDialogRef<EditClassDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              @Inject(MAT_DIALOG_DATA)
              public data: EditClassDialogComponentData) {

    const model = wfm.ProcessConfigure.ProcessConfig[data.Name]
    this.Model = model ? {...model} : {Name: `${wfm.ProcessConfigure.ProcessConfig.Name}${data.Name}`, Body: ''};

    if (data.NewProperty) {
      this.Model.Body = `${this.Model.Body}public object ${data.NewProperty} { get; set; }\n`;
    }
  }

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'csharp',
    readOnly: false
  };

  onSubmit(): void {
    this.wfm.ProcessConfigure.ProcessConfig[this.data.Name] = {
      ...this.Model
    };
    this.dialogRef.close(true);
  }
}
