import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {
  AdminAreaService,
  AutoTesterGroupResult,
  AutoTesterResult,
  AutoTesterSetting,
  Case,
  CheckValue,
  Test
} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatSort} from '@angular/material/sort';
import {MatPaginator} from '@angular/material/paginator';
import {CommandInfo, ObserverService} from '../../../../_services/observer/observer.service';
import {MatTabGroup} from '@angular/material/tabs';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {map, startWith} from 'rxjs/operators';
import {HttpClient} from '@angular/common/http';

@Component({
  selector: 'app-auto-tester',
  templateUrl: './auto-tester.component.html',
  styleUrls: ['./auto-tester.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class AutoTesterComponent implements AfterViewInit {
  IncludeDisabledTest: boolean = true;

  Tests: Test[] = [];
  Cases: Case[] = [];
  Commands: CommandInfo[] = [];
  Settings: AutoTesterSetting[] = [];
  Results: AutoTesterResult[] = [];
  GroupResults: AutoTesterGroupResult[] = [];

  testsColumns: string[] = ['Id', 'Name', 'Description', 'Action'];
  casesColumns: string[] = ['Id', 'Method', 'Name', 'Description', 'CaseType', 'TransactionId', 'Action'];
  valuesColumns: string[] = ['Name', 'Path', 'Type', 'Compare', 'Value', 'Action'];

  dataSource = new MatTableDataSource<Test>(this.Tests);
  expandedTest: Test | null;
  expandedCase: Case | null;

  methodsColumns: string[] = ['Name', 'Action'];
  methodsSource = new MatTableDataSource<CommandInfo>(this.Commands);
  expandedMethod: CommandInfo | null;

  settingsColumns: string[] = ['Id', 'Name', 'Type', 'Description', 'Action'];
  settingsSource = new MatTableDataSource<AutoTesterSetting>(this.Settings);

  ResultsDate: FormGroup = this.formBuilder.group({
    start: [new Date(new Date().getFullYear(), new Date().getMonth(), (new Date().getDate() - 2)), Validators.required],
    end: [new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), Validators.required]
  });

  ResultsFilter: FormGroup = this.formBuilder.group({
    TestId: [null],
    CaseId: [null],
  });

  resultsColumns: string[] = ['Id', 'TestId', 'CaseId', 'Contour', 'DateTime', 'Result', 'Action'];
  resultsSource = new MatTableDataSource<AutoTesterResult>(this.Results);
  expandedResult: AutoTesterResult | null;

  groupResultsColumns: string[] = ['GroupId', 'DateTime', 'Status', 'Action'];
  groupResultsSource = new MatTableDataSource<AutoTesterGroupResult>(this.GroupResults);
  expandedGroupResult: AutoTesterGroupResult | null;
  expandedGroupTestResult: Test | null;

  paginator: MatPaginator;
  methodsPaginator: MatPaginator;
  settingsPaginator: MatPaginator;
  resultsPaginator: MatPaginator;
  groupResultPaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;
  @ViewChild(MatSort, {static: false}) sort: MatSort;

  @ViewChild('TabGroup', {static: false}) TabGroup: MatTabGroup;

  CurrentTab: number;

  message: string;

  monacoReadOnly = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: true
  };

  monacoWrite = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: false
  };

  constructor(private formBuilder: FormBuilder, public app: AppService, private admin: AdminAreaService, private observer: ObserverService, private http: HttpClient) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'tester';
    this.app.getStorage('TesterPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledTest').then(result => {
      this.IncludeDisabledTest = result === 'true';
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('TesterPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  @ViewChild('methodPaginator', {static: false}) set MethodPaginator(paginator: MatPaginator) {
    this.methodsPaginator = paginator;
    if (this.methodsPaginator) {
      this.pageSize = this.methodsPaginator.pageSize;
      this.app.setStorage('TesterPageSize', this.methodsPaginator.pageSize);
      if (this.methodsPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.methodsPaginator.pageIndex;
      }
      this.methodsSource.paginator = this.methodsPaginator;
    }
  }

  @ViewChild('settingPaginator', {static: false}) set SettingPaginator(paginator: MatPaginator) {
    this.settingsPaginator = paginator;
    if (this.settingsPaginator) {
      this.pageSize = this.settingsPaginator.pageSize;
      this.app.setStorage('TesterPageSize', this.settingsPaginator.pageSize);
      if (this.settingsPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.settingsPaginator.pageIndex;
      }
      this.settingsSource.paginator = this.settingsPaginator;
    }
  }

  @ViewChild('resultPaginator', {static: false}) set ResultsPaginator(paginator: MatPaginator) {
    this.resultsPaginator = paginator;
    if (this.resultsPaginator) {
      this.pageSize = this.resultsPaginator.pageSize;
      this.app.setStorage('TesterPageSize', this.resultsPaginator.pageSize);
      if (this.resultsPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.resultsPaginator.pageIndex;
      }
      this.resultsSource.paginator = this.resultsPaginator;
    }
  }

  @ViewChild('groupResultPaginator', {static: false}) set GroupResultsPaginator(paginator: MatPaginator) {
    this.groupResultPaginator = paginator;
    if (this.groupResultPaginator) {
      this.pageSize = this.groupResultPaginator.pageSize;
      this.app.setStorage('TesterPageSize', this.groupResultPaginator.pageSize);
      if (this.groupResultPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.groupResultPaginator.pageIndex;
      }
      this.groupResultsSource.paginator = this.groupResultPaginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/tester');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTests();
        this.getCommands();
        this.getSettings();
        this.getResults(false);
        this.getGroupResults(false);
        clearInterval(interval);
      }
    }, 100);
  }

  getCommands() {
    this.observer.getCommands(true).then(result => {
      this.Commands = result;
      this.methodsSource = new MatTableDataSource<CommandInfo>(this.Commands);
      result.forEach(item => {
        item.Request = JSON.stringify(this.walkObject(item.CommandSchema), null, 2);
        item.CommandSchema = JSON.stringify(item.CommandSchema, null, 2);
        item.Response = JSON.stringify(this.walkObject(item.ResultSchema), null, 2);
        item.ResultSchema = JSON.stringify(item.ResultSchema, null, 2);
      });
    });
  }

  expandCommand(command: CommandInfo | null) {
    this.expandedMethod = command;
  }

  getSettings() {
    this.admin.getTesterSettings().then(result => {
      this.Settings = result;
      this.settingsSource = new MatTableDataSource<AutoTesterSetting>(this.Settings);
    });
  }

  upsertSetting(setting?: AutoTesterSetting) {
    const dialog = this.app.dialogue('Templates', setting ? 'edit_note' : 'add_circle',
      (setting ? 'Edit ' : 'Create ') + ' Setting', null, null, {
        edit: setting,
        width: '40%',
        Submit: setting ? 'Save' : 'Create'
      });
    const BaseUrl = window.location.host;
    const context = setting ? JSON.stringify({
      _comment: 'If you want to update the configuration, you need to change ALL asterisk *** options below',
      Uri: `wss://***/ws`,
      Login: '***',
      Password: '***'
    }, null, 2) : JSON.stringify({
      Uri: `wss://${BaseUrl.includes('localhost') ? 's3.di2p.ru' : BaseUrl}/ws`,
      Login: 'login',
      Password: 'pwd'
    }, null, 2);
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Id: [setting ? setting.Id : null],
      Name: [setting ? setting.Name : null, Validators.required],
      Description: [setting ? setting.Description : null, Validators.required],
      Type: [setting ? setting.Type : 'wss', Validators.required],
      Context: [context, Validators.required],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: ['wss']
        },
      ],
      [
        {
          type: 'monaco',
          label: 'Context:',
          control: 'Context'
        }
      ]
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const AutoTesterSetting = {
            ...dialog.componentInstance.FormGroup.value,
          };
          if (setting) {
            if (context !== dialog.componentInstance.FormGroup.value.Context) {
              AutoTesterSetting.Context = JSON.parse(dialog.componentInstance.FormGroup.value.Context);
            } else {
              delete AutoTesterSetting.Context;
            }
          } else {
            delete AutoTesterSetting.Id;
            AutoTesterSetting.Context = JSON.parse(dialog.componentInstance.FormGroup.value.Context);
          }
          this.admin.upsertTestSetting(AutoTesterSetting).then(result => {
            if (setting) {
              Object.assign(setting, result);
            } else {
              this.Settings.push(result);
              this.settingsSource = new MatTableDataSource<AutoTesterSetting>(this.Settings);
            }
          });
        }
      });
  }

  walkObject(Schema) {
    const PROPS = Schema.properties;
    let child = {};
    const type = function(types) {
      let type = '';
      types.forEach(item => {
        type = type.length > 0 ? type + ' | ' + item : item;
      });
      return type;
    };
    if (PROPS) {
      for (let key in PROPS) {
        //   console.log('key:' + key + ' type:' + PROPS[key].type + ' default:' + PROPS[key].default + ' format:' + PROPS[key].format);
        if (Array.isArray(PROPS[key].type)) {
          switch (PROPS[key].type[0]) {
            case 'boolean':
              child[key] = PROPS[key].default || PROPS[key].type[0];
              break;
            case 'integer':
            case 'number':
              child[key] = PROPS[key].default || PROPS[key].type[0];
              break;
            case 'array':
              child[key] = [PROPS[key].items ? this.walkObject(PROPS[key].items) : {}];
              break;
            case 'object':
              child[key] = PROPS[key].properties ? this.walkObject(PROPS[key]) : {};
              break;
            case 'string':
              child[key] = PROPS[key].default || PROPS[key].format || PROPS[key].type[0];
              break;
            default :
              child[key] = PROPS[key].default || PROPS[key].type[0]?.length > 0 ? type(PROPS[key].type[0]) : PROPS[key].type[0];
              break;
          }
        } else {
          switch (PROPS[key].type) {
            case 'boolean':
              child[key] = PROPS[key].default || PROPS[key].type;
              break;
            case 'integer':
            case 'number':
              child[key] = PROPS[key].default || PROPS[key].type;
              break;
            case 'array':
              child[key] = [PROPS[key].items ? this.walkObject(PROPS[key].items) : {}];
              break;
            case 'object':
              child[key] = PROPS[key].properties ? this.walkObject(PROPS[key]) : {};
              break;
            case 'string':
              child[key] = PROPS[key].default || PROPS[key].format || PROPS[key].type;
              break;
            default :
              child[key] = PROPS[key].default || PROPS[key].type?.length > 0 ? type(PROPS[key].type) : PROPS[key].type;
              break;
          }
        }
      }
      return child;
    } else {
      return {};
    }
  };

  getValues(Schema, path: string) {
    const PROPS = Schema.properties;
    let values = [];
    if (PROPS) {
      for (let key in PROPS) {
        if (Array.isArray(PROPS[key].type)) {
          const value = {
            Name: key,
            Type: PROPS[key].type[0],
            Path: path + '.' + key,
            Compare: 'Unknown'
          };
          values.push(value);
          if (PROPS[key].type[0] === 'object') {
            const propsValues = this.getValues(PROPS[key], `${path}.${key}`);
            values = values.concat(propsValues);
          }
        } else {
          const value = {
            Name: key,
            Type: PROPS[key].type,
            Path: path + '.' + key,
            Compare: 'Unknown'
          };
          values.push(value);
          if (PROPS[key].type === 'object') {
            const propsValues = this.getValues(PROPS[key], `${path}.${key}`);
            values = values.concat(propsValues);
          }
        }
      }
      return values;
    } else {
      return [];
    }
  };


  getTests() {
    this.message = 'Getting Test Configuration...';
    this.admin.getTests(this.IncludeDisabledTest)
      .then(result => {
        this.Tests = result;
        this.dataSource = new MatTableDataSource<Test>(this.Tests);
        this.message = null;
      })
      .catch(error => {
        this.message = error;
      });
  }

  addTest() {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create Test', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Description: [null, Validators.required],
      StepByStep: [false, Validators.required],
      Enabled: [true, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ],
      [
        {
          type: 'select',
          label: 'Step By Step',
          control: 'StepByStep',
          options: [true, false]
        },
        {
          type: 'select',
          label: 'Enabled',
          control: 'Enabled',
          options: [true, false]
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewTest = {
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Description: dialog.componentInstance.FormGroup.get('Description').value,
          StepByStep: dialog.componentInstance.FormGroup.get('StepByStep').value,
          Enabled: dialog.componentInstance.FormGroup.get('Enabled').value
        } as Test;
        this.admin.upsertTest(NewTest)
          .then(result => {
            this.Tests.push(result);
            this.dataSource = new MatTableDataSource<Test>(this.Tests);
          })
          .catch(() => {
          });
      }
    });
  }

  startTest(test: Test, testCase?: Case) {
    const dialog = this.app.dialogue('Templates', 'not_started',
      'Start ' + (testCase ? 'Case' : 'Test'), null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Start'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      SettingId: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Setting',
          control: 'SettingId',
          options: this.Settings,
          prop: 'Id',
          propName: 'Name'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const StartTest = {
          ...dialog.componentInstance.FormGroup.value,
          Payload: {
            TestId: test.Id,
          }
        };
        if (testCase) {
          StartTest.Payload = {
            TestId: testCase.TestId,
            CaseId: testCase.Id
          };
        }
        this.admin.prepareAutoTesterPayload(StartTest)
          .then(result => {
            const sub = this.http.post('https://s3.di2p.ru/xyz/ws/execute', {Payload: result.Payload}).subscribe({
              next: data => {
                this.app.say('accent', JSON.stringify(data, null, 2), 100, null, null, 'OK');
                if (this.expandedCase) {
                  setTimeout(() => {
                    this.getLastResult(this.expandedCase);
                  }, 500);
                }
                sub.unsubscribe();
              },
              error: error => {
                if (error.status !== 0) {
                  this.app.say('warn', JSON.stringify(error.error, null, 2), 100, null, null, 'OK');
                } else {
                  this.app.say('warn', error.name + ': ' + error.message, 100, null, null, 'OK');
                  if (this.expandedCase) {
                    setTimeout(() => {
                      this.getLastResult(this.expandedCase);
                    }, 500);
                  }
                }
                sub.unsubscribe();
              }
            });
          })
          .catch(() => {
          });
      }
    });
  }

  startGroupTest() {
    const dialog = this.app.dialogue('Templates', 'not_started',
      'Start Group Test', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Start'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      SettingId: [null, Validators.required],
      Tests: [null, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Setting',
          control: 'SettingId',
          options: this.Settings,
          prop: 'Id',
          propName: 'Name'
        },
      ],
      [
        {
          type: 'select',
          label: 'Tests',
          control: 'Tests',
          options: this.Tests,
          multiple: true,
          prop: 'Id',
          propName: 'Name'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const tests = dialog.componentInstance.FormGroup.value.Tests;
        const StartTests = {
          ...dialog.componentInstance.FormGroup.value,
          PayloadArray: tests
        };
        delete StartTests.Tests;
        this.admin.prepareAutoTesterPayload(StartTests)
          .then(result => {
            const sub = this.http.post('https://s3.di2p.ru/xyz/ws/executelist', {Payload: result.Payload}).subscribe({
              next: data => {
                this.app.say('accent', JSON.stringify(data, null, 2), 100, null, null, 'OK');
                if (this.expandedCase) {
                  setTimeout(() => {
                    this.getLastResult(this.expandedCase);
                  }, 500);
                }
                sub.unsubscribe();
              },
              error: error => {
                if (error.status !== 0) {
                  this.app.say('warn', JSON.stringify(error.error, null, 2), 100, null, null, 'OK');
                } else {
                  this.app.say('warn', error.name + ': ' + error.message, 100, null, null, 'OK');
                  if (this.expandedCase) {
                    setTimeout(() => {
                      this.getLastResult(this.expandedCase);
                    }, 500);
                  }
                }
                sub.unsubscribe();
              }
            });
          })
          .catch(() => {
          });
      }
    });
  }

  editTest(test: Test) {
    const dialog = this.app.dialogue('Templates', 'edit_note',
      'Edit Test', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [test.Name, Validators.required],
      Description: [test.Description, Validators.required],
      StepByStep: [test.StepByStep, Validators.required],
      Enabled: [test.Enabled, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ],
      [
        {
          type: 'select',
          label: 'Step By Step',
          control: 'StepByStep',
          options: [true, false]
        },
        {
          type: 'select',
          label: 'Enabled',
          control: 'Enabled',
          options: [true, false]
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewTest = {
          ...test,
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Description: dialog.componentInstance.FormGroup.get('Description').value,
          StepByStep: dialog.componentInstance.FormGroup.get('StepByStep').value,
          Enabled: dialog.componentInstance.FormGroup.get('Enabled').value
        } as Test;
        delete NewTest.Cases;
        delete NewTest.CasesSource;
        delete NewTest.Edited;
        this.admin.upsertTest(NewTest)
          .then(result => {
            Object.assign(test, result);
          })
          .catch(() => {
          });
      }
    });
  }

  expandTest(test: Test | null) {
    if (test && test.Id) {
      this.admin.getTestCases(test.Id, this.IncludeDisabledTest)
        .then(result => {
          result.forEach(item => {
            item.Request = JSON.stringify(item.Request, null, 2);
            item.RequestSchema = JSON.stringify({}, null, 2);
            item.Response.JSchema = JSON.stringify(item.Response.JSchema, null, 2);
            // item.Response.Values = JSON.stringify(item.Response.Values, null, 2);
            this.Commands.forEach(command => {
              if (command.Name === item.Method) {
                item.RequestSchema = command.CommandSchema;
              }
            });
          });
          test.Cases = result;
          test.CasesSource = new MatTableDataSource<Case>(test.Cases);
          this.expandedTest = test;
        })
        .catch(() => {
          this.expandedTest = null;
        });
    } else {
      this.expandedTest = null;
    }
  }

  changeActivityTest(test: Test) {
    const enabled = !test.Enabled;
    const UpsertTest = {...test, Enabled: enabled};
    delete UpsertTest.Cases;
    delete UpsertTest.CasesSource;
    delete UpsertTest.Edited;
    this.admin.upsertTest(UpsertTest)
      .then(result => {
        Object.assign(test, result);
      })
      .catch(() => {
        test.Enabled = !enabled;
      });
  }


  getCases() {
    const TestId = this.ResultsFilter.get('TestId').value;
    if (TestId) {
      this.admin.getTestCases(TestId, this.IncludeDisabledTest)
        .then(result => {
          this.Cases = result;
        })
        .catch(() => {
        });
    } else {
      this.Cases = [];
      this.ResultsFilter.get('CaseId').setValue(null);
    }
  }

  addCase(test: Test) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create Case', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Description: [null, Validators.required],
      Method: [null, Validators.required],
      Order: [null, Validators.required],
      CaseType: [null, Validators.required],
      Enabled: [true, Validators.required]
    });
    const filteredCommand = dialog.componentInstance.FormGroup.get('Method').valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value['Name']),
        map(Name => Name ? this._commandName(Name) : this.Commands.slice())
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
        {
          type: 'select',
          label: 'Enabled',
          control: 'Enabled',
          options: [true, false]
        },
      ],
      [
        {
          type: 'autocomplete',
          label: 'Method',
          control: 'Method',
          options: filteredCommand,
          prop: 'Name'
        },
      ],
      [
        {
          type: 'select',
          label: 'Type',
          control: 'CaseType',
          options: ['Positive', 'Negative']
        },
        {
          type: 'long',
          label: 'Order',
          control: 'Order'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewCase = {
          TestId: test.Id,
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Description: dialog.componentInstance.FormGroup.get('Description').value,
          Enabled: dialog.componentInstance.FormGroup.get('Enabled').value,
          Method: dialog.componentInstance.FormGroup.get('Method').value,
          CaseType: dialog.componentInstance.FormGroup.get('CaseType').value,
          TransactionId: dialog.componentInstance.FormGroup.get('Order').value,
        } as Case;
        this.Commands.forEach(item => {
          if (item.Name === NewCase.Method) {
            NewCase.Request = JSON.parse(item.Request);
            NewCase.Response = {
              JSchema: JSON.parse(item.ResultSchema),
              Values: []
            };
            NewCase.Response.Values = this.getValues(NewCase.Response.JSchema, '$');
          }
        });
        this.admin.upsertTestCase(NewCase)
          .then(result => {
            result.Request = JSON.stringify(result.Request, null, 2);
            result.RequestSchema = JSON.stringify({}, null, 2);
            result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
            // result.Response.Values = JSON.stringify(result.Response.Values, null, 2);
            this.Commands.forEach(command => {
              if (command.Name === result.Method) {
                result.RequestSchema = command.CommandSchema;
              }
            });
            test.Cases.push(result);
            test.CasesSource = new MatTableDataSource<Case>(test.Cases);
          })
          .catch(() => {
          });
      }
    });
  }

  editCase(testCase: Case) {
    const dialog = this.app.dialogue('Templates', 'edit_note',
      'Edit Case', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [testCase.Name, Validators.required],
      Description: [testCase.Description, Validators.required],
      Method: [testCase.Method, Validators.required],
      Order: [testCase.TransactionId, Validators.required],
      CaseType: [testCase.CaseType, Validators.required],
      Enabled: [testCase.Enabled, Validators.required]
    });
    const filteredCommand = dialog.componentInstance.FormGroup.get('Method').valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value['Name']),
        map(Name => Name ? this._commandName(Name) : this.Commands.slice())
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        },
        {
          type: 'select',
          label: 'Enabled',
          control: 'Enabled',
          options: [true, false]
        },
      ],
      [
        {
          type: 'autocomplete',
          label: 'Method',
          control: 'Method',
          options: filteredCommand,
          prop: 'Name'
        },
      ],
      [
        {
          type: 'select',
          label: 'Type',
          control: 'CaseType',
          options: ['Positive', 'Negative']
        },
        {
          type: 'long',
          label: 'Order',
          control: 'Order'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewCase = {
          ...testCase,
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Description: dialog.componentInstance.FormGroup.get('Description').value,
          Enabled: dialog.componentInstance.FormGroup.get('Enabled').value,
          Method: dialog.componentInstance.FormGroup.get('Method').value,
          CaseType: dialog.componentInstance.FormGroup.get('CaseType').value,
          TransactionId: dialog.componentInstance.FormGroup.get('Order').value,
        } as Case;
        if (testCase.Method !== dialog.componentInstance.FormGroup.get('Method').value) {
          const confirm = this.app.dialogue('Templates', 'info',
            `Do you want to update the method and related schemas?`,
            null,
            null, {
              width: '40%',
              Theme: 'warn',
              Submit: 'Confirm'
            });
          confirm.afterClosed().subscribe(() => {
            if (confirm.componentInstance.Submit) {
              this.Commands.forEach(item => {
                if (item.Name === NewCase.Method) {
                  NewCase.Request = JSON.parse(item.Request);
                  NewCase.Response = {
                    JSchema: JSON.parse(item.ResultSchema),
                    Values: []
                  };
                  NewCase.Response.Values = this.getValues(NewCase.Response.JSchema, '$');
                }
              });
              this.admin.upsertTestCase(NewCase)
                .then(result => {
                  result.Request = JSON.stringify(result.Request, null, 2);
                  result.RequestSchema = JSON.stringify({}, null, 2);
                  result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
                  this.Commands.forEach(command => {
                    if (command.Name === result.Method) {
                      result.RequestSchema = command.CommandSchema;
                    }
                  });
                  Object.assign(testCase, result);
                  if (this.expandedCase) {
                    this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
                  }
                })
                .catch(() => {
                });
            }
          });
        } else {
          NewCase.Request = JSON.parse(NewCase.Request);
          NewCase.Response = {
            JSchema: JSON.parse(NewCase.Response.JSchema),
            Values: NewCase.Response.Values
          };
          this.admin.upsertTestCase(NewCase)
            .then(result => {
              result.Request = JSON.stringify(result.Request, null, 2);
              result.RequestSchema = JSON.stringify({}, null, 2);
              result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
              this.Commands.forEach(command => {
                if (command.Name === result.Method) {
                  result.RequestSchema = command.CommandSchema;
                }
              });
              Object.assign(testCase, result);
              if (this.expandedCase) {
                this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
              }
            })
            .catch(() => {
            });
        }
      }
    });
  }

  expandCase(testCase: Case | null) {
    this.expandedCase = testCase;
    if (this.expandedCase) {
      this.getLastResult(this.expandedCase);
      this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(testCase.Response.Values);
    }
  }

  upsertTestCase(testCase: Case, key: string) {
    testCase[key] = !testCase[key];
    if (!testCase[key]) {
      const NewCase = {
        ...testCase
      } as Case;
      NewCase.Request = JSON.parse(NewCase.Request);
      NewCase.Response = {
        JSchema: JSON.parse(NewCase.Response.JSchema),
        Values: NewCase.Response.Values
      };
      this.admin.upsertTestCase(NewCase)
        .then(result => {
          result.Request = JSON.stringify(result.Request, null, 2);
          result.RequestSchema = JSON.stringify({}, null, 2);
          result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
          this.Commands.forEach(command => {
            if (command.Name === result.Method) {
              result.RequestSchema = command.CommandSchema;
            }
          });
          Object.assign(testCase, result);
          if (this.expandedCase) {
            this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
          }
        })
        .catch(() => {
        });
    }
  }

  changeActivityCase(testCase: Case) {
    const enabled = !testCase.Enabled;
    const UpsertCase = {
      ...testCase,
      Request: JSON.parse(testCase.Request),
      Response: {
        JSchema: JSON.parse(testCase.Response.JSchema),
        Values: testCase.Response.Values
      },
      Enabled: enabled
    };
    delete UpsertCase.RequestSchema;
    this.admin.upsertTestCase(UpsertCase)
      .then(result => {
        result.Request = JSON.stringify(result.Request, null, 2);
        result.RequestSchema = JSON.stringify({}, null, 2);
        result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
        this.Commands.forEach(command => {
          if (command.Name === result.Method) {
            result.RequestSchema = command.CommandSchema;
          }
        });
        Object.assign(testCase, result);
        if (this.expandedCase) {
          this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
        }
      })
      .catch(() => {
        testCase.Enabled = !enabled;
      });
  }


  addCheck(testCase: Case) {
    const values = this.getValues(JSON.parse(testCase.Response.JSchema), '$');
    console.log(values);
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Add Check', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Path: [null, Validators.required],
      Type: [null, Validators.required],
      Compare: [null, Validators.required],
      Value: [null]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Path',
          control: 'Path'
        },
        {
          type: 'input',
          label: 'Type',
          control: 'Type'
        }
      ],
      [
        {
          type: 'select',
          label: 'Compare',
          control: 'Compare',
          options: ['Unknown', 'In', 'NotIn', 'Equal', 'NotEqual', 'IsNullOrEmpty', 'IsNotNullOrEmpty']
        },
        {
          type: 'input',
          label: 'Value',
          control: 'Value'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpsertCase = {
          ...testCase,
        } as Case;
        const value = {
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Path: dialog.componentInstance.FormGroup.get('Path').value,
          Type: dialog.componentInstance.FormGroup.get('Type').value,
          Compare: dialog.componentInstance.FormGroup.get('Compare').value,
          Value: dialog.componentInstance.FormGroup.get('Value').value
        } as CheckValue;
        UpsertCase.Response.Values.push(value);
        UpsertCase.Request = JSON.parse(UpsertCase.Request);
        UpsertCase.Response = {
          JSchema: JSON.parse(UpsertCase.Response.JSchema),
          Values: UpsertCase.Response.Values
        };
        this.admin.upsertTestCase(UpsertCase)
          .then(result => {
            result.Request = JSON.stringify(result.Request, null, 2);
            result.RequestSchema = JSON.stringify({}, null, 2);
            result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
            this.Commands.forEach(command => {
              if (command.Name === result.Method) {
                result.RequestSchema = command.CommandSchema;
              }
            });
            Object.assign(testCase, result);
            if (this.expandedCase) {
              this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
            }
          })
          .catch(() => {
          });
      }
    });
  }

  editCheck(testCase: Case, check: CheckValue) {
    const values = this.getValues(JSON.parse(testCase.Response.JSchema), '$');
    console.log(values);
    const dialog = this.app.dialogue('Templates', 'edit_note',
      'Edit Check', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [check.Name, Validators.required],
      Path: [check.Path, Validators.required],
      Type: [check.Type, Validators.required],
      Compare: [check.Compare, Validators.required],
      Value: [check.Value]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'Path',
          control: 'Path'
        },
        {
          type: 'input',
          label: 'Type',
          control: 'Type'
        }
      ],
      [
        {
          type: 'select',
          label: 'Compare',
          control: 'Compare',
          options: ['Unknown', 'In', 'NotIn', 'Equal', 'NotEqual', 'IsNullOrEmpty', 'IsNotNullOrEmpty']
        },
        {
          type: 'input',
          label: 'Value',
          control: 'Value'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpsertCase = {
          ...testCase,
        } as Case;
        const value = {
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          Path: dialog.componentInstance.FormGroup.get('Path').value,
          Type: dialog.componentInstance.FormGroup.get('Type').value,
          Compare: dialog.componentInstance.FormGroup.get('Compare').value,
          Value: dialog.componentInstance.FormGroup.get('Value').value
        } as CheckValue;
        Object.assign(check, value);
        UpsertCase.Request = JSON.parse(UpsertCase.Request);
        UpsertCase.Response = {
          JSchema: JSON.parse(UpsertCase.Response.JSchema),
          Values: UpsertCase.Response.Values
        };
        this.admin.upsertTestCase(UpsertCase)
          .then(result => {
            result.Request = JSON.stringify(result.Request, null, 2);
            result.RequestSchema = JSON.stringify({}, null, 2);
            result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
            this.Commands.forEach(command => {
              if (command.Name === result.Method) {
                result.RequestSchema = command.CommandSchema;
              }
            });
            Object.assign(testCase, result);
            if (this.expandedCase) {
              this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
            }
          })
          .catch(() => {
          });
      }
    });
  }

  removeCheck(testCase: Case, check: CheckValue) {
    const UpsertCase = {
      ...testCase,
    } as Case;
    UpsertCase.Response.Values.forEach((item, i) => {
      if (check.Name === item.Name && check.Path === item.Path) {
        UpsertCase.Response.Values.splice(i, 1);
      }
    });
    UpsertCase.Request = JSON.parse(UpsertCase.Request);
    UpsertCase.Response = {
      JSchema: JSON.parse(UpsertCase.Response.JSchema),
      Values: UpsertCase.Response.Values
    };
    this.admin.upsertTestCase(UpsertCase)
      .then(result => {
        result.Request = JSON.stringify(result.Request, null, 2);
        result.RequestSchema = JSON.stringify({}, null, 2);
        result.Response.JSchema = JSON.stringify(result.Response.JSchema, null, 2);
        this.Commands.forEach(command => {
          if (command.Name === result.Method) {
            result.RequestSchema = command.CommandSchema;
          }
        });
        Object.assign(testCase, result);
        if (this.expandedCase) {
          this.expandedCase.Response.ValuesSource = new MatTableDataSource<CheckValue>(result.Response.Values);
        }
      })
      .catch(() => {
      });
  }


  getLastResult(testCase: Case) {
    this.admin.getAutoTesterResults({
      TestId: testCase.TestId,
      CaseId: testCase.Id,
      DateFrom: null,
      DateTo: null,
      Count: 1,
      Id: null
    }).then(result => {
      if (result.length > 0) {
        result[0].Data = JSON.stringify(result[0].Data, null, 2);
        result[0].DateTime = result[0].DateTime ? new Date(result[0].DateTime).toLocaleString('RU') : null;
        result[0].GroupDateTime = result[0].GroupDateTime ? new Date(result[0].GroupDateTime).toLocaleString('RU') : null;
        testCase.LastResult = result[0];
      } else {
        testCase.LastResult = null;
      }
    });
  }

  getResults(More: boolean) {
    const timeZone = -this.ResultsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.ResultsDate.get('start').value.getFullYear(), this.ResultsDate.get('start').value.getMonth(), this.ResultsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.ResultsDate.get('end').value.getFullYear(), this.ResultsDate.get('end').value.getMonth(), this.ResultsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    let Id = null;
    if (More) {
      if (this.Results.length > 0) {
        Id = this.Results[this.Results.length - 1].Id;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    const filter = {
      ...this.ResultsFilter.value,
      DateFrom: DateFrom,
      DateTo: DateTo,
      Count: this.pageSize + 1,
      Id: Id
    };
    this.admin.getAutoTesterResults(filter).then(result => {
      result.forEach(item => {
        item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null;
        item.GroupDateTime = item.GroupDateTime ? new Date(item.GroupDateTime).toLocaleString('RU') : null;
        item.Data = JSON.stringify(item.Data, null, 2);
      });
      if (More && result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        if (More) {
          this.Results = this.Results.concat(result);
        } else {
          this.Results = result;
        }
      }
      this.resultsSource = new MatTableDataSource<AutoTesterResult>(this.Results);
    });
  }

  expandResult(result: any | null) {
    this.expandedResult = result;
  }


  getGroupResults(More: boolean) {
    const timeZone = -this.ResultsDate.get('start').value.getTimezoneOffset() / 60;
    const DateFrom = new Date(this.ResultsDate.get('start').value.getFullYear(), this.ResultsDate.get('start').value.getMonth(), this.ResultsDate.get('start').value.getDate(), timeZone).toJSON();
    const DateTo = new Date(this.ResultsDate.get('end').value.getFullYear(), this.ResultsDate.get('end').value.getMonth(), this.ResultsDate.get('end').value.getDate() + 1, 2, 59, 59, timeZone).toJSON();
    let Index = null;
    if (More) {
      if (this.GroupResults.length > 0) {
        Index = this.GroupResults[this.GroupResults.length - 1].Index;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    const filter = {
      DateFrom: DateFrom,
      DateTo: DateTo,
      Count: this.pageSize + 1,
      Index
    };
    this.admin.getAutoTesterGroupResults(filter).then(result => {
      result.forEach(item => {
        item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null;
        item.DateExecute = item.DateExecute ? new Date(item.DateExecute).toLocaleString('RU') : null;
      });
      if (More && result.length <= 0) {
        this.app.say('accent', 'No more entries');
        this.message = null;
      } else {
        if (More) {
          this.GroupResults = this.GroupResults.concat(result);
        } else {
          this.GroupResults = result;
        }
      }
      this.groupResultsSource = new MatTableDataSource<AutoTesterGroupResult>(this.GroupResults);
    });
  }

  expandGroupResult(result: AutoTesterGroupResult | null) {
    this.expandedGroupResult = result;
    if (this.expandedGroupResult) {
      this.admin.getDetailAutoTesterGroupResults(this.expandedGroupResult.GroupId).then(result => {
        result.Tests.forEach(test => {
          test.DateExecute = test.DateExecute ? new Date(test.DateExecute).toLocaleString('RU') : null;
          test.Cases.map(value => {
            value.Data = JSON.stringify(value.Data, null, 2);
            value.DateExecute = value.DateExecute ? new Date(value.DateExecute).toLocaleString('RU') : null;
          });
        });
        result.TestsSource = new MatTableDataSource<Test>(result.Tests);
        result.DateTime = result.DateTime ? new Date(result.DateTime).toLocaleString('RU') : null;
        Object.assign(this.expandedGroupResult, result);
      });
    }
  }

  expandTestResult(result: any | null) {
    this.expandedGroupTestResult = result;
  }

  applyFilter(event: Event, source) {
    const filterValue = (event.target as HTMLInputElement).value;
    source.filter = filterValue.trim().toLowerCase();
    if (source.paginator) {
      source.paginator.firstPage();
    }
  }

  private _commandName(name): CommandInfo[] {
    const filterValue = name.toLowerCase();
    return this.Commands.filter(command => command.Name.toLowerCase().includes(filterValue));
  }

}
