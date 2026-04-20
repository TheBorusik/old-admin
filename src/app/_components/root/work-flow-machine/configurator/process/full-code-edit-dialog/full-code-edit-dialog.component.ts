import {Component, Inject, OnInit} from '@angular/core';
import {Process, ProcessAssembly, WebData, WfmService} from "../../../../../../_services/wfm/wfm.service";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {DiagnosticModel} from "../../../../../app-dialog/app-dialog.component";
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";
import {SelectStageTypeDialogComponent} from "../select-stage-type-dialog/select-stage-type-dialog.component";
import {ProcessComponent} from "../process.component";
import {filter, take} from "rxjs/operators";
import {rules} from "../stage/monaco-editor-conf/custom-rules";
import {MonacoEditorLoaderService} from "@materia-ui/ngx-monaco-editor";
import CustomLanguage from "../stage/monaco-editor-conf/custom-lang";
import {getKeyWords, getSnippet, getSnippets, ReplaceProcess} from "../stage/monaco-editor-conf/custom-snippets";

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
  dictionary = new Array<string>();
  registerCompletionItemProvider;
  code: string;
  initCode: string;
  valid: boolean;

  constructor(public dialogRef: MatDialogRef<FullCodeEditDialogComponent>,
              public dialog: MatDialog,
              public app: AppService,
              public wfm: WfmService,
              private monacoLoaderService: MonacoEditorLoaderService,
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

  // editorInit(editor: MonacoStandaloneCodeEditor) {
  //   this.editor = editor;
  //
  // }


  editorInit(editor: MonacoStandaloneCodeEditor, actions: string[]) {
    // Here you can access editor instance
    this.editor = editor;

    const wfm = this.wfm;

    const component = this;

    if (actions.includes('createproperty')) {
      editor.addAction({
        id: "createproperty",
        label: "Create Propertry",
        keybindings: [
          monaco.KeyMod.Alt | monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
          monaco.KeyMod.chord(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK,
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP
          ),
        ],
        precondition: null,
        keybindingContext: null,
        contextMenuGroupId: "navigation",
        contextMenuOrder: 1.5,
        run: function (ed) {

          const position = ed.getPosition();
          const line = ed.getModel().getLineContent(position.lineNumber)

          const {prop, name} = /(?<name>Context|InitObject)\.(?<prop>\w*\b)/g.exec(line).groups;

          if (prop) {
            component.wfm.showEditModelDialog(name, prop, (process) => {
              component.init(process)
            });
          }
        },

      })
    }
  }


  public init(process: ProcessAssembly = null) {
    if (process)
      this.data.Process = process;

    this.wfm.getCodeProcessAssembly(this.data.Process).then(({Code, Errors}) => {
      this.initCode = Code;
      this.code = Code;
      this.setErrors(Errors);

    }).finally(() => {
      this.pending = false;
    });
  }

  ngOnInit(): void {
    this.init()

    this.monacoLoaderService.isMonacoLoaded$.pipe(filter((isLoaded: boolean) => isLoaded), take(1)).subscribe(() => {
      monaco.editor.defineTheme(this.getTheme(),
        {
          base: this.getTheme(),
          inherit: true,
          rules,
          colors: {}
        });


      setTimeout(() => {
        this.updateMonaco('csharp');
      }, 500);
      // TODO: do not apply custom theme for typescript or includes TS theme.
    });
  }

  getTheme = () => this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark';

  monacoOptions = {
    theme: this.getTheme(),
    language: 'csharp',
    readOnly:  true
  };

  updateMonaco(language) {

    const component = this;

    monaco.languages.setMonarchTokensProvider(language, CustomLanguage);
    const hints = this.dictionary;
    this.registerCompletionItemProvider = monaco.languages.registerCompletionItemProvider(language, {
      provideCompletionItems: function (model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };
        const returns = hints.map(x => getSnippet(`return ${x}`, `return ${x};`, 'Next Stage', range));
        return {
          suggestions: [
            ...returns,
            ...ReplaceProcess(component.wfm.ProcessConfigure?.ProcessConfig.TypeName + 'ProcessResult', getSnippets(range)),
            ...getKeyWords(range)
          ]
        };
      }
    });
    this.monacoOptions = {
      theme: this.getTheme(),
      language: language,
      readOnly: this.wfm.ProcessConfigure.Locked
    };
  }

  validateCode() {
    this.wfm.validateProcessAssemblyCode(this.code).then((errors) => {
      this.setErrors(errors);
    })
  }

  formatCode() {
    this.wfm.formatProcessAssemblyCode(this.code).then((code) => {
      this.code = code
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
        this.wfm.createProcessAssembly(this.code, this.data.Process.WebData,this.data.Process.TypeName).then(assembly => {
          this.dialogRef.close(assembly);
        })
      } else {
        this.valid = false;
        this.app.say('warn', 'Syntax not valid!', 100, null, null, 'OK');
      }
    })
  }
}
