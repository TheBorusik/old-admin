import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import * as CodeMirror from 'codemirror';
import 'codemirror/addon/hint/show-hint';
import {Observable} from 'rxjs';
import {filter, map, startWith, take} from 'rxjs/operators';
import {Process, ProcessVersion, WfmService} from '../../../../../../_services/wfm/wfm.service';
import {AdapterInfoService, Command, Event} from '../../../../../../_services/adapter-info/adapter-info.service';
import {ConfiguratorComponent} from '../../configurator.component';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';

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
  Versions: ProcessVersion[] = [];
  filteredProcessVersion: Observable<ProcessVersion[]>;

  Commands = new Array<Command>();
  filteredCommand: Observable<Command[]>;
  Events = new Array<Event>();
  filteredEvent: Observable<Event[]>;

  monacoOptions = {
    theme: this.app.AppMode === 'light-theme'? 'vs' : 'vs-dark',
    language: 'csharp',
  };

  stageName: string;
  registerCompletionItemProvider;

  constructor(public app: AppService, public wfm: WfmService, public configurator: ConfiguratorComponent, private adapterInfo: AdapterInfoService,
              private formBuilder: FormBuilder, private monacoLoaderService: MonacoEditorLoaderService) {
    CodeMirror.registerHelper('hint', 'return ', (cm) => {
      return {
        from: cm.getDoc().getCursor(),
        to: cm.getDoc().getCursor(),
        list: ['hints.return']
      };
    });
  }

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
          this.wfm.PROCESSES_DATA.forEach(item => {
            if (item.Name === this.ProcessForm.get('ProcessName').value) {
              this.Versions = item.Versions;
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
            this.wfm.Stage['ProcessVersion'] = this.ProcessForm.get('ProcessVersion').value;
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
    }
    const hints = this.dictionary;
    CodeMirror.commands['autocomplete'] = function(cm, getHints, options) {
      const value = cm.getDoc().getLine(cm.getDoc().getCursor().line);
      if (value.match('return\\s+$')) {
        options = {
          hint: () => {
            return {
              from: cm.getDoc().getCursor(),
              to: cm.getDoc().getCursor(),
              list: hints
            };
          }
        };
        CodeMirror.showHint(cm, getHints, options);
      } else {
        options = undefined;
        CodeMirror.showHint(cm, getHints, options);
      }
    };
    // const hints = this.dictionary;
    this.monacoLoaderService.isMonacoLoaded$
      .pipe(
        filter(isLoaded => isLoaded),
        take(1)
      )
      .subscribe(() => {
        this.registerCompletionItemProvider = monaco.languages.registerCompletionItemProvider('csharp', {
          provideCompletionItems: function(model, position) {
            const word = model.getWordUntilPosition(position);
            const range = {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: word.startColumn,
              endColumn: word.endColumn
            };
            const suggestions = hints.map(item => ({
              label: 'return ' + item,
              kind: monaco.languages.CompletionItemKind.Function,
              documentation: 'Next stage',
              insertText: 'return ' + item,
              range: range
            }));
            suggestions.push({
                label: 'switch',
                kind: monaco.languages.CompletionItemKind.Function,
                documentation: 'Switch',
                insertText:
                  'switch ((string)ResultCode) {\n' +
                  '\tcase ResultCodes.Success : \n' +
                  '\t\treturn;\n' +
                  '\tdefault : \n' +
                  '\t\treturn;\n' +
                  '}\n',
                range: range
              }
            );
            return {
              suggestions: suggestions
            };
          }
        });
      });
  }

  changeMonacoLang() {
    if (this.registerCompletionItemProvider) {
      this.registerCompletionItemProvider.dispose();
    }
    const language = this.monacoOptions.language === 'typescript'? 'csharp' : 'typescript';
    this.monacoOptions = {
      theme: this.app.AppMode === 'light-theme'? 'vs' : 'vs-dark',
      language: language,
    };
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
        const suggestions = hints.map(item => ({
          label: 'return ' + item,
          kind: monaco.languages.CompletionItemKind.Function,
          documentation: 'Next stage',
          insertText: 'return ' + item,
          range: range
        }));
        suggestions.push({
            label: 'switch',
            kind: monaco.languages.CompletionItemKind.Function,
            documentation: 'Switch',
            insertText:
              'switch ((string)ResultCode) {\n' +
              '\tcase ResultCodes.Success : \n' +
              '\t\treturn;\n' +
              '\tdefault : \n' +
              '\t\treturn;\n' +
              '}\n',
            range: range
          }
        );
        return {
          suggestions: suggestions
        };
      }
    });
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
          this.wfm.Stage['ProcessVersion'] = this.ProcessForm.get('ProcessVersion').value;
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
          this.wfm.Stage['MakeCommandPayloadScript'] = command.Json;
        }
      }
    });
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
      if (this.registerCompletionItemProvider) {
        this.registerCompletionItemProvider.dispose();
      }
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
    this.wfm.PROCESSES_DATA.forEach(item => {
      if (item.Name === value) {
        this.Versions = item.Versions;
      }
    });
    this.filteredProcessVersion = this.ProcessForm.get('ProcessVersion').valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? value : value.Version),
      map(version => version ? this._ProcessVersion(version) : this.Versions.slice())
    );
    this.ProcessForm.get('ProcessVersion').setValue('');
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().includes(filterValue));
  }

  private _ProcessVersion(value: string): ProcessVersion[] {
    const filterValue = value.toLowerCase();
    return this.Versions.filter(option => option.Version.toLowerCase().includes(filterValue));
  }

  // endregion
}
