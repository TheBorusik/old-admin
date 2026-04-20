import {Component, Inject} from '@angular/core';
import {CodeModel, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {MatSelectionListChange} from "@angular/material/list";
import {
  AddGlobalModelDialogComponent,
  AddGlobalModelDialogComponentData
} from "./add-global-model-dialog/add-global-model-dialog.component";
import {DiagnosticModel} from "../../../../../app-dialog/app-dialog.component";
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";
import {EditClassDialogComponentData} from "../edit-class-dialog/edit-class-dialog.component";

export interface EditGlobalModelsDialogComponentData {
}

export interface GlobalModel {
  Category: string;
  TypeName: string;
  Code: string;
}


// models/category-group.ts
export interface CategoryGroup {
  Category: string;
  Models: GlobalModel[];
}

@Component({
  selector: 'app-edit-globals-model-dialog',
  templateUrl: './edit-global-models-dialog.component.html',
  styleUrls: ['./edit-global-models-dialog.component.scss']
})
export class EditGlobalModelsDialogComponent {
  categories: CategoryGroup[] = [];
  selectedModel: GlobalModel | null = null;
  editor: MonacoStandaloneCodeEditor;
  valid: boolean;

  constructor(public dialogRef: MatDialogRef<EditGlobalModelsDialogComponent>,
              public app: AppService,
              public wfm: WfmService,
              private dialog: MatDialog,
              @Inject(MAT_DIALOG_DATA)
              public data: EditGlobalModelsDialogComponentData) {

    console.log(data)
  }

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'csharp',
    readOnly: false
  };

  ngOnInit() {
    this.loadGlobalModels();
  }

  editorInit(editor: MonacoStandaloneCodeEditor) {
    // Here you can access editor instance
    this.editor = editor;
  }

  loadGlobalModels(newModel: GlobalModel = null) {
    this.wfm.getGlobalModels().then((globalModels: GlobalModel[]) => {
      const groups: { [key: string]: GlobalModel[] } = {};

      globalModels.forEach(classModel => {
        if (!groups[classModel.Category]) {
          groups[classModel.Category] = [];
        }
        groups[classModel.Category].push(classModel);
      });

      this.categories = Object.keys(groups).map(category => ({
        Category: category,
        Models: groups[category]
      }));

      if (newModel != null) {
        this.selectModel(this.categories.find(x => x.Category == newModel.Category).Models.find(x => x.TypeName == newModel.TypeName));
      } else if (this.categories.length > 0 && this.categories[0].Models.length > 0) {
        this.selectModel(this.categories[0].Models[0]);
      }
    });
  }

  selectModel(classModel: GlobalModel) {
    this.selectedModel = classModel;
  }

  openAddClassDialog() {
    const dialogRef = this.dialog.open(AddGlobalModelDialogComponent, {
      width: '500px',
      data: {Categories: this.categories.map(x => x.Category)} as AddGlobalModelDialogComponentData
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const newModel: GlobalModel = {
          Category: result.category,
          TypeName: result.name,
          Code: "",
        };

        this.wfm.addGlobalModel(newModel.Category, newModel.TypeName, newModel, true).then((_) => {
          this.loadGlobalModels(newModel);
        })
          .catch(errors => {
            this.setErrors(errors)
          })
      }
    });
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

  onSubmit(): void {
    this.dialogRef.close()
  }

  validateCode() {
    this.wfm.validateProcessAssemblyGlobalModel(this.selectedModel).then((errors) => {
      this.setErrors(errors);
    })
  }

  formatCode() {
    this.wfm.formatProcessAssemblyCode(this.selectedModel.Code).then((code) => {
      this.selectedModel.Code = code
    })
  }

  saveModel() {
    this.wfm.addGlobalModel(this.selectedModel.Category, this.selectedModel.TypeName, this.selectedModel).then((_) => {
      this.app.say('accent', 'Syntax valid', 1);
    })
      .catch(errors => {
        this.setErrors(errors)
      })
  }

  commitModel() {
    this.wfm.addGlobalModel(this.selectedModel.Category, this.selectedModel.TypeName, this.selectedModel).then((_) => {
      this.app.say('accent', 'Syntax valid', 1);
    })
      .catch(errors => {
        this.setErrors(errors)
      })
  }
}
