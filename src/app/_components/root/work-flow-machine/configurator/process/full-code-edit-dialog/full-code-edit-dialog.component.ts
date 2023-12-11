import {Component, Inject, OnInit} from '@angular/core';
import {ProcessAssembly, WebData, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {DiagnosticModel} from "../../../../../app-dialog/app-dialog.component";
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";
import {editor} from "monaco-editor";

export interface FullCodeEditDialogComponentData {
  Process: ProcessAssembly
}

@Component({
  selector: 'app-full-code-edit-dialog',
  templateUrl: './full-code-edit-dialog.component.html',
  styleUrls: ['./full-code-edit-dialog.component.scss']
})
export class FullCodeEditDialogComponent implements OnInit {
  pending: boolean;
  editor: MonacoStandaloneCodeEditor;
  code: string;
  initCode: string;
  valid: boolean;

  constructor(public dialogRef: MatDialogRef<FullCodeEditDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              @Inject(MAT_DIALOG_DATA)
              public data: FullCodeEditDialogComponentData) {
    this.pending = true;
    this.valid = false;
  }

  getColor() {
    if (!this.valid)
      return 'red';

    if (this.isDraft())
      return 'yellow';

    return 'green';
  }

  isDraft() {
    return this.code === this.initCode;
  }

  editorInit(editor: MonacoStandaloneCodeEditor) {
    this.editor = editor;

  }

  ngOnInit(): void {
    this.wfm.getCodeProcessAssembly(this.data.Process).then(({Code, Errors}) => {
      this.initCode = Code;
      this.code = Code;
      this.setErrors(Errors);

    }).finally(() => {
      this.pending = false;
    });
  }

  validateCode() {
    this.wfm.validateProcessAssemblyCode(this.code).then((errors) => {
      this.setErrors(errors);
    })
  }

  setErrors(errors: DiagnosticModel[]) {
    const markers = errors.map((x: DiagnosticModel) => ({
      startLineNumber: x.StartLine,
      startColumn: x.StartColumn,
      endLineNumber: x.EndLine,
      endColumn: x.EndColumn,
      message: x.Message,
      severity: 8
    }));

    monaco.editor.setModelMarkers(this.editor.getModel(), 'errors', markers);

    if (errors.length == 0) {
      this.valid = true;
      this.app.say('accent', 'Syntax valid', 1);
    } else {
      this.valid = false;
    }

  }

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'csharp',
    readOnly: false
  };

  onSubmit(): void {
    this.wfm.validateProcessAssemblyCode(this.code).then(errors => {
      if (errors) {
        this.wfm.createProcessAssembly(this.code, this.data.Process.WebData).then(assembly => {
          this.dialogRef.close(assembly);
        })
      } else {
        this.valid = false;
        this.app.say('warn', 'Syntax not valid!', 100, null, null, 'OK');
      }
    })
  }
}
