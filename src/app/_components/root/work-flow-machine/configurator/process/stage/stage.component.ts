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
import {getKeyWords, getSnippet, getSnippets} from './monaco-editor-conf/custom-snippets';
import {Process, WfmService} from '../../../../../../_services/wfm/wfm.service';
import {ProcessComponent} from '../process.component';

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
  filteredProcessName: Observable<Process[]>;

  stageName: string;
  registerCompletionItemProvider;

  viewUpdateSub: Subscription;

  constructor(public app: AppService,
              public wfm: WfmService,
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
          this.CRUDForm = this.formBuilder.group({
            CommandName: [{
              value: this.wfm.Stage['CommandName'],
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
              value: this.wfm.Stage['CommandName'],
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
          this.ProcessForm = this.formBuilder.group({
            ProcessName: [{
              value: this.wfm.Stage['ProcessName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required],
            ProcessVersion: [{
              value: this.wfm.Stage['ProcessVersion'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });
          this.wfm.PROCESSES_DATA.forEach(process => {
            if (process.Name === this.ProcessForm.get('ProcessName').value) {
              process.Versions.forEach(version => {
                if (version.Version === process.DefaultVersion) {
                  this.ProcessForm.get('ProcessVersion').setValue(version.Version);
                  this.ProcessForm.get('ProcessVersion').disable();
                }
              });
            }
          });
          this.filteredProcessName = this.ProcessForm.get('ProcessName').valueChanges.pipe(
            startWith(''),
            map(value => typeof value === 'string' ? value : value.Name),
            map(name => name ? this._ProcessName(name) : this.wfm.PROCESSES_DATA.slice())
          );
          this.ProcessForm.get('ProcessName').valueChanges.subscribe(() => {
            this.wfm.Stage['ProcessName'] = this.ProcessForm.get('ProcessName').value;
          });
          this.ProcessForm.get('ProcessVersion').valueChanges.subscribe(() => {
            this.wfm.Stage['ProcessVersion'] = null;
          });
          break;
        }
        case 'Event': {
          this.EventForm = this.formBuilder.group({
            EventName: [{
              value: this.wfm.Stage['EventName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required],
            NextStageName: [{
              value: this.wfm.Stage['NextStageName'],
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
          this.dictionary.push('\"' + stage + '\"');
        }
      });
    }
  }

  stageUpdate() {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'CRUD': {
          const commandName = this.CRUDForm.get('CommandName').value;
          const crudModel = this.adapterInfo.CRUDModels.find(x=>x.CommandName.toLowerCase().includes(commandName.toLowerCase()))
          this.wfm.Stage['CommandName'] = commandName;
          if(crudModel) {
            this.wfm.Stage['Model'] = crudModel.Model;
            this.wfm.Stage['Action'] = crudModel.Action;
          }
          break;
        }
        case 'Command': {
          this.wfm.Stage['CommandName'] = this.CommandForm.get('CommandName').value;
          break;
        }
        case 'SubStart': {
          this.wfm.Stage['ProcessName'] = this.ProcessForm.get('ProcessName').value;
          this.wfm.Stage['ProcessVersion'] = null;
          break;
        }
        case 'Event': {
          this.wfm.Stage['EventName'] = this.EventForm.get('EventName').value;
          this.wfm.Stage['NextStageName'] = this.EventForm.get('NextStageName').value;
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
            ...getSnippets(range),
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
        if (!this.wfm.Stage['MakeCommandPayloadScript']) {
          const commandScript = JSON.parse(command.Json);
          let script = '';
          Object.keys(commandScript).forEach(key => {
            if (typeof commandScript[key] === 'object') {
              script += this.newJObject(key, commandScript[key]);
            } else {
              script += 'Command.' + key + ' = ;\n';
            }
          });
          this.wfm.Stage['MakeCommandPayloadScript'] = script.toString();
        }
      }
    });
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

  private _ProcessName(value: string): Process[] {
    const filterValue = value.toLowerCase();
    this.wfm.PROCESSES_DATA.forEach(process => {
      if (process.Name === value) {
        process.Versions.forEach(version => {
          if (version.Version === process.DefaultVersion) {
            // this.Versions = [version];
            console.log(version);
            // console.log(this.filteredProcessVersion);
            this.ProcessForm.get('ProcessVersion').setValue(version.Version);
            this.ProcessForm.get('ProcessVersion').disable();
          }
        });
      }
    });
    // this.filteredProcessVersion = this.ProcessForm.get('ProcessVersion').valueChanges.pipe(
    //   startWith(''),
    //   map(value => typeof value === 'string' ? value : value.Version),
    //   map(version => version ? this._ProcessVersion(version) : this.Versions.slice())
    // );
    // this.ProcessForm.get('ProcessVersion').setValue('');
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().includes(filterValue));
  }

  // endregion
}
