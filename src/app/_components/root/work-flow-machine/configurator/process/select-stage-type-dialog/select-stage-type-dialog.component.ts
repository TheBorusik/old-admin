import {Component, Inject} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {WfmService} from "../../../../../../_services/wfm/wfm.service";
import {Branch} from "../../../../system/releases/add-system-dialog/add-system-dialog.component";

interface SelectRepositoryBranchDialogData {
  StageName: string
}

@Component({
  selector: 'app-select-stage-type-dialog',
  templateUrl: './select-stage-type-dialog.component.html',
  styleUrls: ['./select-stage-type-dialog.component.scss']
})
export class SelectStageTypeDialogComponent {
  Form: FormGroup;

  constructor(public dialogRef: MatDialogRef<SelectStageTypeDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              private formBuilder: FormBuilder,
              @Inject(MAT_DIALOG_DATA)
              public data: SelectRepositoryBranchDialogData) {
    this.Form = this.formBuilder.group({
      StageType: [null, Validators.required],
    });

  }

  setValue(stageType: string) {
    this.Form.get('StageType').setValue(stageType);
  }

  onSubmit(): void {
    if (this.Form.valid) {
      const {StageType} = this.Form.value;
      this.dialogRef.close({name: this.data.StageName, type: StageType})
    }
  }
}
