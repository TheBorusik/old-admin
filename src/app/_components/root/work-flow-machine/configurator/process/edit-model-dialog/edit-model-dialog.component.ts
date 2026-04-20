import {Component, Inject} from '@angular/core';
import {CodeModel, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {MatSelectionListChange} from "@angular/material/list";

export interface EditModelDialogComponentData {
  Models: CodeModel[]
}

@Component({
  selector: 'app-edit-model-dialog',
  templateUrl: './edit-model-dialog.component.html',
  styleUrls: ['./edit-model-dialog.component.scss']
})
export class EditModelDialogComponent {

  selectedModel: CodeModel;

  constructor(public dialogRef: MatDialogRef<EditModelDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              @Inject(MAT_DIALOG_DATA)
              public data: EditModelDialogComponentData) {

    console.log(data)
  }

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'csharp',
    readOnly: false
  };

  selectModel($event: MatSelectionListChange) {
    this.selectedModel = $event.source.selectedOptions.selected[0].value;
  }

  deleteSelected($event: KeyboardEvent) {
    if ($event.key == 'Delete') {
      this.data.Models = this.data.Models.filter(x => x !== this.selectedModel)
    }
  }

  onSubmit(): void {
    this.dialogRef.close(this.data.Models)
  }
}
