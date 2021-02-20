import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
// import * as CodeMirror from 'codemirror';
// import 'codemirror/addon/hint/show-hint';
import {Observable} from 'rxjs';
import {filter, map, startWith, take} from 'rxjs/operators';
import {Process, ProcessVersion, WfmService} from '../../../../../../_services/wfm/wfm.service';
import {AdapterInfoService, Command, Event} from '../../../../../../_services/adapter-info/adapter-info.service';
import {ConfiguratorComponent} from '../../configurator.component';
import {MonacoEditorLoaderService} from '@materia-ui/ngx-monaco-editor';
import IMonarchLanguageRule = monaco.languages.IMonarchLanguageRule;
import ITokenThemeRule = monaco.editor.ITokenThemeRule;
import vCode from './custon-lang.js';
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
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'csharp',
  };

  stageName: string;
  suggestions = [
    //         suggestions.push({
    //           label: 'sw',
    //           kind: monaco.languages.CompletionItemKind.Snippet,
    //           documentation: 'switch ((string)ResultCode)',
    //           insertText:
    //             'switch ((string)ResultCode) {\n' +
    //             '\tcase ResultCodes.Success : \n' +
    //             '\t\treturn;\n' +
    //             '\tdefault : \n' +
    //             '\t\treturn;\n' +
    //             '}\n',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'jo',
    //           kind: monaco.languages.CompletionItemKind.Snippet,
    //           documentation: 'JObject.FromObject',
    //           insertText:
    //             'JObject.FromObject(new {\n' +
    //             '\t$0\n}\n',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'asd',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'AsDynamic',
    //           insertText: '((object)Context.${1:condition}).AsDynamic()',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'Context',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Context',
    //           insertText: 'Context',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'Command',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Command',
    //           insertText: 'Command',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'InitCommand',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'InitCommand',
    //           insertText: 'InitCommand',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'Error',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Error',
    //           insertText: 'Error',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'Success',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Success',
    //           insertText: 'Success',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'InitObject',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'InitObject',
    //           insertText: 'InitObject',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'JObject',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'JObject',
    //           insertText: 'JObject',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'Result',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Result',
    //           insertText: 'Result',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'ResultCode',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'ResultCode',
    //           insertText: 'ResultCode',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'ResultCodes',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'ResultCodes',
    //           insertText: 'ResultCodes',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'CommandResult',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'CommandResult',
    //           insertText: 'CommandResult',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
    //         suggestions.push({
    //           label: 'join',
    //           kind: monaco.languages.CompletionItemKind.Keyword,
    //           documentation: 'Join',
    //           insertText: 'Join(${1:arr}, x => x.${2:leftId}, y => y.${3:rightId}, (x, y) => ((JObject)x).AddOrUpdate("${4:prop}", (${5:type})${6:value}))',
    //           insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    //           range: range
    //         });
  ]
  registerCompletionItemProvider;

  constructor(public app: AppService, public wfm: WfmService, public configurator: ConfiguratorComponent, private adapterInfo: AdapterInfoService,
              private formBuilder: FormBuilder, private monacoLoaderService: MonacoEditorLoaderService) {
    // CodeMirror.registerHelper('hint', 'return ', (cm) => {
    //   return {
    //     from: cm.getDoc().getCursor(),
    //     to: cm.getDoc().getCursor(),
    //     list: ['hints.return']
    //   };
    // });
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
    // const hints = this.dictionary;
    // CodeMirror.commands['autocomplete'] = function(cm, getHints, options) {
    //   const value = cm.getDoc().getLine(cm.getDoc().getCursor().line);
    //   if (value.match('return\\s+$')) {
    //     options = {
    //       hint: () => {
    //         return {
    //           from: cm.getDoc().getCursor(),
    //           to: cm.getDoc().getCursor(),
    //           list: hints
    //         };
    //       }
    //     };
    //     CodeMirror.showHint(cm, getHints, options);
    //   } else {
    //     options = undefined;
    //     CodeMirror.showHint(cm, getHints, options);
    //   }
    // };
    // const hints = this.dictionary;
    this.monacoLoaderService.isMonacoLoaded$
      .pipe(
        filter(isLoaded => isLoaded),
        take(1)
      )
      .subscribe(() => {
        monaco.editor.defineTheme(this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
          {
            base: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
            inherit: true,
            rules: [
              {token: 'Context', foreground: 'efba00'},
              {token: 'Command', foreground: '019aee'},
              {token: 'InitCommand', foreground: '019aee'},
              {token: 'Error', foreground: 'ff0000'},
              {token: 'Success', foreground: '44ff00'},
              {token: 'InitObject', foreground: 'a400fd'},
              {token: 'JObject', foreground: '3dc990'},
              {token: 'Result', foreground: '44ff00'},
              {token: 'ResultCode', foreground: 'ff8400'},
              {token: 'ResultCodes', foreground: 'ff8400'},
              {token: 'CommandResult', foreground: '44ff00'},
            ],
            colors: {}
          });
        this.updateMonaco('csharp');
      });
  }

  changeMonacoLang() {
    const language = this.monacoOptions.language === 'typescript' ? 'csharp' : 'typescript';
    this.monacoOptions = {
      theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
      language: language,
    };
    this.updateMonaco(language);
  }

  updateMonaco(language) {
    if (this.registerCompletionItemProvider) {
      this.registerCompletionItemProvider.dispose();
    }
    // const keys: IMonarchLanguageRule[] = this.getKeyWords().map(x => ([x, x]));
    monaco.languages.setMonarchTokensProvider(language, vCode);
    // const rules: ITokenThemeRule[] = this.getKeyWords().map(x => ({token: x, foreground: '4a9cd6'}));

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
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Next stage',
          insertText: 'return ' + item + ';',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        }));
        suggestions.push({
          label: 'sw',
          kind: monaco.languages.CompletionItemKind.Snippet,
          documentation: 'switch ((string)ResultCode)',
          insertText:
            'switch ((string)ResultCode) {\n' +
            '\tcase ResultCodes.Success : \n' +
            '\t\treturn;\n' +
            '\tdefault : \n' +
            '\t\treturn;\n' +
            '}\n',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'jo',
          kind: monaco.languages.CompletionItemKind.Snippet,
          documentation: 'JObject.FromObject',
          insertText:
            'JObject.FromObject(new {\n' +
            '\t$0\n}\n',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'asd',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'AsDynamic',
          insertText: '((object)Context.${1:condition}).AsDynamic()',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'Context',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Context',
          insertText: 'Context',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'Command',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Command',
          insertText: 'Command',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'InitCommand',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'InitCommand',
          insertText: 'InitCommand',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'Error',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Error',
          insertText: 'Error',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'Success',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Success',
          insertText: 'Success',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'InitObject',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'InitObject',
          insertText: 'InitObject',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'JObject',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'JObject',
          insertText: 'JObject',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'Result',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Result',
          insertText: 'Result',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'ResultCode',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'ResultCode',
          insertText: 'ResultCode',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'ResultCodes',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'ResultCodes',
          insertText: 'ResultCodes',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'CommandResult',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'CommandResult',
          insertText: 'CommandResult',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        suggestions.push({
          label: 'join',
          kind: monaco.languages.CompletionItemKind.Keyword,
          documentation: 'Join',
          insertText: 'Join(${1:arr}, x => x.${2:leftId}, y => y.${3:rightId}, (x, y) => ((JObject)x).AddOrUpdate("${4:prop}", (${5:type})${6:value}))',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range
        });
        return {
          suggestions
        };
      }
    });
    monaco.editor.setTheme(this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark');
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

  getKeyWords() {
    return [
      'extern', 'alias', 'using', 'bool', 'decimal', 'sbyte', 'byte', 'short',
      'ushort', 'int', 'uint', 'long', 'ulong', 'char', 'float', 'double',
      'object', 'dynamic', 'string', 'assembly', 'is', 'as', 'ref',
      'out', 'this', 'base', 'new', 'typeof', 'void', 'checked', 'unchecked',
      'default', 'delegate', 'var', 'const', 'if', 'else', 'switch', 'case',
      'while', 'do', 'for', 'foreach', 'in', 'break', 'continue', 'goto',
      'return', 'throw', 'try', 'catch', 'finally', 'lock', 'yield', 'from',
      'let', 'where', 'join', 'on', 'equals', 'into', 'orderby', 'ascending',
      'descending', 'select', 'group', 'by', 'namespace', 'partial', 'class',
      'field', 'event', 'method', 'param', 'property', 'public', 'protected',
      'internal', 'private', 'abstract', 'sealed', 'static', 'struct', 'readonly',
      'volatile', 'virtual', 'override', 'params', 'get', 'set', 'add', 'remove',
      'operator', 'true', 'false', 'implicit', 'explicit', 'interface', 'enum',
      'null', 'async', 'await', 'fixed', 'sizeof', 'stackalloc', 'unsafe', 'nameof',
      'when'
    ];
  }

  getCsharp() {
    return {
      defaultToken: '',
      tokenPostfix: '.cs',

      brackets: [
        {open: '{', close: '}', token: 'delimiter.curly'},
        {open: '[', close: ']', token: 'delimiter.square'},
        {open: '(', close: ')', token: 'delimiter.parenthesis'},
        {open: '<', close: '>', token: 'delimiter.angle'}
      ],

      keywords: [
        'extern', 'alias', 'using', 'bool', 'decimal', 'sbyte', 'byte', 'short',
        'ushort', 'int', 'uint', 'long', 'ulong', 'char', 'float', 'double',
        'object', 'dynamic', 'string', 'assembly', 'is', 'as', 'ref',
        'out', 'this', 'base', 'new', 'typeof', 'void', 'checked', 'unchecked',
        'default', 'delegate', 'var', 'const', 'if', 'else', 'switch', 'case',
        'while', 'do', 'for', 'foreach', 'in', 'break', 'continue', 'goto',
        'return', 'throw', 'try', 'catch', 'finally', 'lock', 'yield', 'from',
        'let', 'where', 'join', 'on', 'equals', 'into', 'orderby', 'ascending',
        'descending', 'select', 'group', 'by', 'namespace', 'partial', 'class',
        'field', 'event', 'method', 'param', 'property', 'public', 'protected',
        'internal', 'private', 'abstract', 'sealed', 'static', 'struct', 'readonly',
        'volatile', 'virtual', 'override', 'params', 'get', 'set', 'add', 'remove',
        'operator', 'true', 'false', 'implicit', 'explicit', 'interface', 'enum',
        'null', 'async', 'await', 'fixed', 'sizeof', 'stackalloc', 'unsafe', 'nameof',
        'when'
      ],

      namespaceFollows: [
        'namespace', 'using',
      ],

      parenFollows: [
        'if', 'for', 'while', 'switch', 'foreach', 'using', 'catch', 'when'
      ],

      operators: [
        '=', '??', '||', '&&', '|', '^', '&', '==', '!=', '<=', '>=', '<<',
        '+', '-', '*', '/', '%', '!', '~', '++', '--', '+=',
        '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>', '=>'
      ],

      symbols: /[=><!~?:&|+\-*\/\^%]+/,

      // escape sequences
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

      // The main tokenizer for our languages
      tokenizer: {
        root: [

          // identifiers and keywords
          [/\@?[a-zA-Z_]\w*/, {
            cases: {
              '@namespaceFollows': {token: 'keyword.$0', next: '@namespace'},
              '@keywords': {token: 'keyword.$0', next: '@qualified'},
              '@default': {token: 'identifier', next: '@qualified'}
            }
          }],

          // whitespace
          {include: '@whitespace'},

          // delimiters and operators
          [/}/, {
            cases: {
              '$S2==interpolatedstring': {token: 'string.quote', next: '@pop'},
              '$S2==litinterpstring': {token: 'string.quote', next: '@pop'},
              '@default': '@brackets'
            }
          }],
          [/[{}()\[\]]/, '@brackets'],
          [/[<>](?!@symbols)/, '@brackets'],
          [/@symbols/, {
            cases: {
              '@operators': 'delimiter',
              '@default': ''
            }
          }],


          // numbers
          [/[0-9_]*\.[0-9_]+([eE][\-+]?\d+)?[fFdD]?/, 'number.float'],
          [/0[xX][0-9a-fA-F_]+/, 'number.hex'],
          [/0[bB][01_]+/, 'number.hex'], // binary: use same theme style as hex
          [/[0-9_]+/, 'number'],

          // delimiter: after number because of .\d floats
          [/[;,.]/, 'delimiter'],

          // strings
          [/"([^"\\]|\\.)*$/, 'string.invalid'],  // non-teminated string
          [/"/, {token: 'string.quote', next: '@string'}],
          [/\$\@"/, {token: 'string.quote', next: '@litinterpstring'}],
          [/\@"/, {token: 'string.quote', next: '@litstring'}],
          [/\$"/, {token: 'string.quote', next: '@interpolatedstring'}],

          // characters
          [/'[^\\']'/, 'string'],
          [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
          [/'/, 'string.invalid']
        ],

        qualified: [
          [/[a-zA-Z_][\w]*/, {
            cases: {
              '@keywords': {token: 'keyword.$0'},
              '@default': 'identifier'
            }
          }],
          [/\./, 'delimiter'],
          ['', '', '@pop'],
        ],

        namespace: [
          {include: '@whitespace'},
          [/[A-Z]\w*/, 'namespace'],
          [/[\.=]/, 'delimiter'],
          ['', '', '@pop'],
        ],

        comment: [
          [/[^\/*]+/, 'comment'],
          // [/\/\*/,    'comment', '@push' ],    // no nested comments :-(
          ['\\*/', 'comment', '@pop'],
          [/[\/*]/, 'comment']
        ],

        string: [
          [/[^\\"]+/, 'string'],
          [/@escapes/, 'string.escape'],
          [/\\./, 'string.escape.invalid'],
          [/"/, {token: 'string.quote', next: '@pop'}]
        ],

        litstring: [
          [/[^"]+/, 'string'],
          [/""/, 'string.escape'],
          [/"/, {token: 'string.quote', next: '@pop'}]
        ],

        litinterpstring: [
          [/[^"{]+/, 'string'],
          [/""/, 'string.escape'],
          [/{{/, 'string.escape'],
          [/}}/, 'string.escape'],
          [/{/, {token: 'string.quote', next: 'root.litinterpstring'}],
          [/"/, {token: 'string.quote', next: '@pop'}]
        ],

        interpolatedstring: [
          [/[^\\"{]+/, 'string'],
          [/@escapes/, 'string.escape'],
          [/\\./, 'string.escape.invalid'],
          [/{{/, 'string.escape'],
          [/}}/, 'string.escape'],
          [/{/, {token: 'string.quote', next: 'root.interpolatedstring'}],
          [/"/, {token: 'string.quote', next: '@pop'}]
        ],

        whitespace: [
          [/^[ \t\v\f]*#((r)|(load))(?=\s)/, 'directive.csx'],
          [/^[ \t\v\f]*#\w.*$/, 'namespace.cpp'],
          [/[ \t\v\f\r\n]+/, ''],
          [/\/\*/, 'comment', '@comment'],
          [/\/\/.*$/, 'comment'],
        ],
      },
    };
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
