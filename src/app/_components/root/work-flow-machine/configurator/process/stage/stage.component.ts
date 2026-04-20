import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Observable, Subscription} from 'rxjs';
import {filter, map, startWith, take} from 'rxjs/operators';
import {
  AdapterCommand,
  AdapterInfoService,
  CRUDModel,
  Event
} from '../../../../../../_services/adapter-info/adapter-info.service';
import {ConfiguratorComponent} from '../../configurator.component';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';
import CustomLanguage from './monaco-editor-conf/custom-lang.js';
import {rules} from './monaco-editor-conf/custom-rules';
import {getKeyWords, getSnippet, getSnippets, ReplaceProcess} from './monaco-editor-conf/custom-snippets';
import {ProcessModel, WfmService} from '../../../../../../_services/wfm/wfm.service';
import {ProcessComponent} from '../process.component';

import {MatDialog} from "@angular/material/dialog";
import {SelectStageTypeDialogComponent} from "../select-stage-type-dialog/select-stage-type-dialog.component";
import {MonacoStandaloneCodeEditor} from "@materia-ui/ngx-monaco-editor/lib/interfaces";
import {WebSocketService} from "../../../../../../_services/web-socket/web-socket.service";

@Component({
  selector: 'app-stage',
  templateUrl: './stage.component.html',
  styleUrls: ['./stage.component.scss']
})

export class StageComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;

  CRUDForm: FormGroup;
  CommandForm: FormGroup;
  ProcessForm: FormGroup;
  EventForm: FormGroup;
  dictionary = new Array<string>();

  filteredCommand: Observable<AdapterCommand[]>;

  filteredCRUDCommand: Observable<CRUDModel[]>;
  filteredEvent: Observable<Event[]>;
  filteredProcessName: Observable<ProcessModel[]>;

  stageName: string;

  stageDisplayName: string;
  registerCompletionItemProvider;

  viewUpdateSub: Subscription;

  constructor(public app: AppService,
              public wfm: WfmService,
              public dialog: MatDialog,
              public process: ProcessComponent,
              public configurator: ConfiguratorComponent,
              private adapterInfo: AdapterInfoService,
              private formBuilder: FormBuilder,
              private monacoLoaderService: MonacoEditorLoaderService) {
    this.viewUpdateSub = this.wfm.update.subscribe(() => {
      this.viewUpdate();
    });
  }


  getTheme = () => this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark';

  monacoOptions = {
    theme: this.getTheme(),
    language: 'csharp',
    readOnly: this.wfm.ProcessConfigure ? this.wfm.ProcessConfigure.Locked : true
  };

  ngOnInit(): void {
    this.viewUpdate();
    if (this.wfm.ProcessConfigure) {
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
  }

  ngAfterViewInit() {
    if (!this.wfm.StageConfigure) {
      this.goBack();
    } else {
      this.wfm.lineRemove();
    }
  }

  viewUpdate() {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'CRUD': {
          const model = this.wfm.Stage.Properties['Model']
          const action = this.wfm.Stage.Properties['Action'];
          const crudModel = this.adapterInfo.CRUDModels.find(x => x.Model == model && x.Action == action)
          this.CRUDForm = this.formBuilder.group({
            CommandName: [{
              value: this.wfm.Stage.Properties['CommandName'] ?? crudModel?.CommandName ?? '',
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required],
            Model: [{
              value: this.wfm.Stage.Properties['Model'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required],
            Action: [{
              value: this.wfm.Stage.Properties['Action'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });
          this.filteredCRUDCommand = this.CRUDForm.get('CommandName').valueChanges
            .pipe(
              startWith(''),
              map(value => typeof value === 'string' ? value : value.Name),
              map(Name => Name ? this._crudCommandName(Name) : this.adapterInfo.CRUDModels)
            );
          break;
        }
        case 'Command': {
          this.CommandForm = this.formBuilder.group({
            CommandName: [{
              value: this.wfm.Stage.Properties['CommandName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });
          this.filteredCommand = this.CommandForm.get('CommandName').valueChanges
            .pipe(
              startWith(''),
              map(value => typeof value === 'string' ? value : value.Name),
              map(Name => Name ? this._commandName(Name) : this.adapterInfo.Commands.slice())
            );
          break;
        }
        case 'SubStart': {
          if (!this.wfm.Stage.Properties["ProcessName"])
            this.wfm.Stage.Properties["ProcessName"] = this.getInitialProcessName();

          this.ProcessForm = this.formBuilder.group({
            ProcessName: [{
              value: this.wfm.Stage.Properties['ProcessName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required],
            ProcessTypeName: [{
              value: this.wfm.Stage.Properties['ProcessTypeName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });

          this.filteredProcessName = this.ProcessForm.get('ProcessName').valueChanges.pipe(
            startWith(''),
            map(value => typeof value === 'string' ? value : value.Name),
            map(name => name ? this._ProcessName(name) : this.wfm.PROCESSES_DATA.slice())
          );
          this.ProcessForm.get('ProcessName').valueChanges.subscribe((value) => {
            this.wfm.Stage.Properties['ProcessName'] = value
            this.ProcessForm.get('ProcessTypeName').setValue(this.wfm.PROCESSES_DATA.find(x => x.Name == value)?.TypeName)
          });
          break;
        }
        case 'Event': {
          this.EventForm = this.formBuilder.group({
            EventName: [{
              value: this.wfm.Stage.Properties['EventName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });
          this.filteredEvent = this.EventForm.get('EventName').valueChanges
            .pipe(
              startWith(''),
              map(value => typeof value === 'string' ? value : value.Name),
              map(Name => Name ? this._eventName(Name) : this.adapterInfo.Events.slice())
            );
          break;
        }
      }
    }
    if (this.wfm.ProcessConfigure) {
      this.stageName = this.wfm.StageConfigure;
      this.dictionary = [];
      Object.keys(this.wfm.ProcessConfigure.ProcessConfig.Stages).forEach(stage => {
        if (stage !== this.wfm.StageConfigure) {
          this.dictionary.push(stage);
        }
      });
    }
  }

  getInitialProcessName(): string {
    if (this.wfm.Stage.Properties["ProcessName"]) {
      return this.wfm.Stage.Properties["ProcessName"];
    } else if (this.wfm.Stage.Properties["ProcessTypeName"]) {
      const process = this._ProcessTypeName(this.wfm.Stage.Properties["ProcessTypeName"]);
      return process ? process.Name : '';
    }
    return '';
  }

  stageUpdate() {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'CRUD': {
          // const model = this.CRUDForm.get('Model').value;
          // const action = this.CRUDForm.get('Action').value;
          const commandName = this.CRUDForm.get('CommandName').value;
          const crudModel = this.adapterInfo.CRUDModels.find(x => x.CommandName == commandName)
          if (crudModel) {
            this.wfm.Stage.Properties['CommandName'] = crudModel.CommandName;
            if (crudModel) {
              this.wfm.Stage.Properties['Model'] = crudModel.Model;
              this.wfm.Stage.Properties['Action'] = crudModel.Action;
            }
          }
          break;
        }
        case 'Command': {
          this.wfm.Stage.Properties['CommandName'] = this.CommandForm.get('CommandName').value;
          break;
        }
        case 'SubStart': {
          this.wfm.Stage.Properties['ProcessName'] = this.ProcessForm.get('ProcessName').value;
          this.wfm.Stage.Properties['ProcessTypeName'] = this.ProcessForm.get('ProcessTypeName').value;
          break;
        }
        case 'Event': {
          this.wfm.Stage.Properties['EventName'] = this.EventForm.get('EventName').value;
          break;
        }
      }
    }
    this.wfm.getStageReturns();
  }

  stageErrorUpdate(value) {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'CRUD': {
          this.wfm.Stage.GetErrorNextStage = value;
          break;
        }
        case 'Command': {
          this.wfm.Stage.GetErrorNextStage = value;
          break;
        }
        case 'SubStart': {
          this.wfm.Stage.GetErrorNextStage = value;
          break;
        }
        case 'Event': {
          this.wfm.Stage.GetErrorNextStage = value;
          break;
        }
      }
    }
    this.wfm.getStageReturns();
  }

  changeMonacoLang() {
    const language = this.monacoOptions.language === 'typescript' ? 'csharp' : 'typescript';
    setTimeout(() => {
      this.updateMonaco(language);
    }, 500);
  }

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

  goBack() {
    let process;
    if (this.wfm.ProcessConfigureName) {
      process = this.wfm.ProcessConfigureName.replace(/\s/g, '');
    }
    this.app.navigate('/home/wfm/configurator/' + process);
  }

  // getAdapterInfo() {
  //   this.adapterInfo.GetAdaptersInfo().then(result => {
  //     result.forEach(item => {
  //       this.Events = this.Events.concat(item.Events);
  //       this.Commands = this.Commands.concat(item.Commands);
  //     });
  //     this.Events = this.app.uniq_array(this.Events, 'Name');
  //     this.Commands = this.app.uniq_array(this.Commands, 'Name');
  //   });
  // }

  setMakePayload(event) {
    this.adapterInfo.Commands.forEach(command => {
      if (command.Name === event.option.value) {
        if (!this.wfm.Stage.GetData) {
          const commandScript = JSON.parse(command.Json);
          let script = '';
          Object.keys(commandScript).forEach(key => {
            if (typeof commandScript[key] === 'object') {
              script += this.newJObject(key, commandScript[key]);
            } else {
              script += 'Command.' + key + ' = ;\n';
            }
          });
          this.wfm.Stage.GetData = script.toString();
        }
      }
    });
  }


  editorInit(editor: MonacoStandaloneCodeEditor, actions: string[]) {
    // Here you can access editor instance


    const wfm = this.wfm;

    const component = this;

    editor.addAction({
      id: "format",
      label: "Create/Edit Stage",
      keybindings: [
        monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF,
      ],
      precondition: null,
      keybindingContext: null,
      contextMenuGroupId: "navigation",
      contextMenuOrder: 1.5,
      run: function (ed) {
        wfm.formatProcessAssemblyCode(ed.getModel().getValue())
          .then(code => {

            ed.getModel().setValue(code)
          });
      },
    });

    if (actions.includes('returnProperties')) {
      editor.addAction({
        id: "returnProperties",
        label: "Create ReturnProperties",
        keybindings: [
          monaco.KeyMod.CtrlCmd | monaco.KeyMod.Alt | monaco.KeyCode.KeyR,
          // chord
          monaco.KeyMod.chord(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK,
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyM
          ),
        ],
        precondition: null,
        keybindingContext: null,
        contextMenuGroupId: "navigation",
        contextMenuOrder: 1.5,
        run: function (ed) {

          component.wfm.developerExecute("System.WFM.CRUD.GetProperties", {
            Model: component.wfm.Stage.Properties["Model"]
          })
            .then(result => {
              const position = ed.getPosition();
              ed.executeEdits('insert-text', [{
                range: monaco.Range.fromPositions(position),
                text: `ReturnProperties = new[] {\n \t\t"${result.Config.KeyName}",\n ${result.Config.Properties.map(x => `\t\t"${x.Name}"`).join(',\n')}\n\t}`
              }]);
            })
            .catch(error => {
              console.log(error);
            })

        },
      });
    }

    if (actions.includes('initObject')) {
      editor.addAction({
        id: "initObject",
        label: "Create InitObject",
        keybindings: [
          monaco.KeyMod.CtrlCmd | monaco.KeyMod.Alt | monaco.KeyCode.KeyP,
          // chord
          monaco.KeyMod.chord(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK,
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyM
          ),
        ],
        precondition: null,
        keybindingContext: null,
        contextMenuGroupId: "navigation",
        contextMenuOrder: 1.5,
        run: function (ed) {

          component.wfm.developerExecute("System.WFM.Process.GetInitObjectStructure", {
            ProcessTypeName: component.wfm.Stage.Properties["ProcessTypeName"]
          })
            .then(result => {
              const position = ed.getPosition();
              ed.executeEdits('insert-text', [{
                range: monaco.Range.fromPositions(position),
                text: result.InitObjectStructure
              }]);
            })
            .catch(error => {
              console.log(error);
            })

        },
      });
    }


    if (actions.includes('createstage')) {
      editor.addAction({
        id: "createstage",
        label: "Create/Edit Stage",
        keybindings: [
          monaco.KeyMod.Alt | monaco.KeyCode.Enter,
          // chord
          monaco.KeyMod.chord(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK,
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyM
          ),
        ],
        precondition: null,
        keybindingContext: null,
        contextMenuGroupId: "navigation",
        contextMenuOrder: 1.5,
        run: function (ed) {

          const position = ed.getPosition();
          const line = ed.getModel().getLineContent(position.lineNumber)

          const stageName = /return\s*(?<name>[^;]*);/.exec(line)?.groups?.name;

          component.openStageTypeDialog(stageName);
        },
      });
    }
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
            component.wfm.showEditModelDialog(name, prop, () => {


            });
          }
        },

      })
    }

  }


  openStageTypeDialog(name: string) {
    let exist = false;
    Object.keys(this.wfm.ProcessConfigure.ProcessConfig.Stages).forEach(stageName => {
      if (stageName === name) {
        exist = true;
      }
    });

    if (exist) {
      this.wfm.editStage(name)
    } else {
      const dialogRef = this.dialog.open(SelectStageTypeDialogComponent, {
        width: '70%',
        panelClass: 'dialog',
        data: {
          StageName: name
        }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.wfm.addStageInternal(result.type, result.name);
          this.wfm.editStage(result.name)
        }
      });
    }
  }

  newJObject(key, JObject): string {
    let script = 'Command.' + key + ' = JObject.FromObject(new {\n';
    Object.keys(JObject).forEach(object => {
      if (typeof JObject[object] === 'object') {
        script += this.newObject(object, JObject[object]);
      } else {
        script += '\t' + object + ' = ,\n';
      }
    });
    script += '\n});\n';
    return script;
  }

  newObject(key, object): string {
    let script = key + ' = new {\n';
    Object.keys(object).forEach(value => {
      if (typeof object[value] === 'object') {
        script += '\t' + this.newObject(value, object[value]) + '\n';
      } else {
        script += '\t\t' + value + ' = ,\n';
      }
    });
    script += '\t}';
    return '\t' + script;
  }

  remove() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Stage "' + this.wfm.StageConfigure + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.deleteStage(this.wfm.StageConfigure);
        if (!this.wfm.ProcessList) {
          this.goBack();
        }
      }
    });
  }

  ngOnDestroy() {
    this.wfm.StageConfigure = null;
    this.registerCompletionItemProvider?.dispose();
    if (this.wfm.ProcessConfigureName) {
      this.wfm.getStageReturns();
      setTimeout(() => {
        this.wfm.lineCreate();
      }, 100);
    }
    if (this.registerCompletionItemProvider) {
      this.registerCompletionItemProvider.dispose();
    }
    if (this.viewUpdateSub) {
      this.viewUpdateSub.unsubscribe();
    }
  }

  // region Filtered

  private _crudCommandName(name: string): CRUDModel[] {
    const filterValue = name.toLowerCase();
    return this.adapterInfo.CRUDModels.filter(command => command.CommandName.toLowerCase().includes(filterValue));
  }

  private _commandName(name: string): AdapterCommand[] {
    const filterValue = name.toLowerCase();
    return this.adapterInfo.Commands.filter(command => command.Name.toLowerCase().includes(filterValue));
  }

  private _eventName(name: string): Event[] {
    const filterValue = name.toLowerCase();
    return this.adapterInfo.Events.filter(event => event.Name.toLowerCase().includes(filterValue));
  }

  private _ProcessName(value: string): ProcessModel[] {
    const filterValue = value.toLowerCase();
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().includes(filterValue));
  }

  private _ProcessTypeName(value: string): ProcessModel {
    const filterValue = value.toLowerCase();
    return this.wfm.PROCESSES_DATA.find(option => option.TypeName.toLowerCase().includes(filterValue));
  }


  // endregion
}
