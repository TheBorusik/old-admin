import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Observable} from 'rxjs';
import {filter, map, startWith, take} from 'rxjs/operators';
import {Process, ProcessVersion, WfmService} from '../../../../../../_services/wfm/wfm.service';
import {AdapterInfoService, Command, Event} from '../../../../../../_services/adapter-info/adapter-info.service';
import {ConfiguratorComponent} from '../../configurator.component';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';
import CustomLanguage from './monaco-editor-conf/custom-lang.js';
import {rules} from './monaco-editor-conf/custom-rules';
import {getKeyWords, getSnippet, getSnippets} from './monaco-editor-conf/custom-snippets';

@Component({
  selector: 'app-stage',
  templateUrl: './stage.component.html',
  styleUrls: ['./stage.component.scss']
})

export class StageComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;

  CommandForm: FormGroup;
  ProcessForm: FormGroup;
  EventForm: FormGroup;
  dictionary = new Array<string>();

  filteredProcessName: Observable<Process[]>;
  // Versions: ProcessVersion[] = [];
  // filteredProcessVersion: Observable<ProcessVersion[]>;

  Commands = new Array<Command>();
  filteredCommand: Observable<Command[]>;
  Events = new Array<Event>();
  filteredEvent: Observable<Event[]>;

  stageName: string;
  registerCompletionItemProvider;

  constructor(public app: AppService, public wfm: WfmService, public configurator: ConfiguratorComponent, private adapterInfo: AdapterInfoService,
              private formBuilder: FormBuilder, private monacoLoaderService: MonacoEditorLoaderService) {
  }

  getTheme = () => this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark';

  monacoOptions = {
    theme: this.getTheme(),
    language: 'csharp',
    readOnly: this.wfm.ProcessConfigure ? this.wfm.ProcessConfigure.Locked : true
  };

  ngOnInit(): void {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'Command': {
          this.CommandForm = this.formBuilder.group({
            CommandName: [{
              value: this.wfm.Stage['CommandName'],
              disabled: this.wfm.ProcessConfigure.Locked
            }, Validators.required]
          });
          this.getCommands();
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
                  // this.Versions = [version];
                  console.log(version);
                  console.log(this.wfm.Stage['ProcessVersion']);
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
          this.getEvents();
          break;
        }
      }
    }
    if (this.wfm.ProcessConfigure) {
      this.stageName = this.wfm.StageConfigure;
      Object.keys(this.wfm.ProcessConfigure.ProcessConfig.Stages).forEach(stage => {
        if (stage !== this.wfm.StageConfigure) {
          this.dictionary.push('\"' + stage + '\"');
        }
      });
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
      provideCompletionItems: function(model, position) {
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

  ngAfterViewInit() {
    if (!this.wfm.StageConfigure) {
      this.goBack();
    } else {
      this.wfm.lineRemove();
    }
  }

  goBack() {
    if (this.wfm.Stage) {
      switch (this.wfm.Stage['Type']) {
        case 'Command': {
          this.wfm.Stage['CommandName'] = this.CommandForm.get('CommandName').value;
          break;
        }
        case 'SubStart': {
          this.wfm.Stage['ProcessName'] = this.ProcessForm.get('ProcessName').value;
          // this.wfm.Stage['ProcessVersion'] = this.ProcessForm.get('ProcessVersion').value;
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
    let process;
    if (this.wfm.ProcessConfigureName) {
      process = this.wfm.ProcessConfigureName.replace(/\s/g, '');
    }
    this.app.navigate('/home/wfm/configurator/' + process);
  }

  getCommands() {
    this.adapterInfo.GetAdaptersInfo().then(result => {
      result.forEach(item => {
        this.Commands = this.Commands.concat(item.Commands);
      });
      this.filteredCommand = this.CommandForm.get('CommandName').valueChanges
        .pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value.Name),
          map(Name => Name ? this._commandName(Name) : this.Commands.slice())
        );
    });
  }

  getEvents() {
    this.adapterInfo.GetAdaptersInfo().then(result => {
      result.forEach(item => {
        this.Events = this.Events.concat(item.Events);
      });
      this.Events = this.app.uniq_array(this.Events, 'Name');
      this.filteredEvent = this.EventForm.get('EventName').valueChanges
        .pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value.Name),
          map(Name => Name ? this._eventName(Name) : this.Events.slice())
        );
    });
  }

  setMakePayload(event) {
    this.Commands.forEach(command => {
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
    script += '\n}\n';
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
        this.goBack();
      }
    });
  }

  ngOnDestroy() {
    this.wfm.StageConfigure = null;
    if (this.wfm.ProcessConfigureName) {
      this.wfm.getStageReturns();
      setTimeout(() => {
        this.wfm.lineCreate();
      }, 100);
    }
    if (this.registerCompletionItemProvider) {
      this.registerCompletionItemProvider.dispose();
    }
  }

  // region Filtered
  private _commandName(name: string): Command[] {
    const filterValue = name.toLowerCase();
    return this.Commands.filter(command => command.Name.toLowerCase().includes(filterValue));
  }

  private _eventName(name: string): Event[] {
    const filterValue = name.toLowerCase();
    return this.Events.filter(event => event.Name.toLowerCase().includes(filterValue));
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

  // private _ProcessVersion(value: string): ProcessVersion[] {
  //   const filterValue = value.toLowerCase();
  //   return this.Versions.filter(option => option.Version.toLowerCase().includes(filterValue));
  // }

  // endregion
}
