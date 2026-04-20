import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, IndicatorCounter, IndicatorType} from '../../../../_services/admin-area/admin-area.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatSort} from '@angular/material/sort';
import {MatTabGroup} from '@angular/material/tabs';

@Component({
  selector: 'app-indicators',
  templateUrl: './indicators.component.html',
  styleUrls: ['./indicators.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class IndicatorsComponent implements AfterViewInit {
  CurrentTab: number;

  message: string;

  typesColumns: string[] = ['CounterType', 'DatasetType', 'IndicatorType', 'Conditions', 'DefaultFields', 'Fields', 'Groups', 'Counters', 'Action'];
  countersColumns: string[] = ['Id', 'Name', 'Span', 'TimeZone', 'CounterType', 'MercId', 'DateTime', 'Action'];

  typesSource = new MatTableDataSource<IndicatorType>([]);
  countersSource = new MatTableDataSource<IndicatorCounter>([]);

  IncludeDisabledCounters: boolean;

  typesPaginator: MatPaginator;
  countersPaginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  @ViewChild(MatSort, {static: false}) sort: MatSort;

  @ViewChild('TabGroup', {static: false}) TabGroup: MatTabGroup;

  constructor(public app: AppService, public admin: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'indicators';

    this.app.getStorage('IndicatorsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledCounters').then(result => {
      this.IncludeDisabledCounters = result === 'true';
    });
  }

  @ViewChild('typesPaginator', {static: false}) set TypesPaginator(paginator: MatPaginator) {
    this.typesPaginator = paginator;
    if (this.typesPaginator) {
      this.pageSize = this.typesPaginator.pageSize;
      this.app.setStorage('IndicatorsPageSize', this.typesPaginator.pageSize);
      if (this.typesPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.typesPaginator.pageIndex;
      }
      this.typesSource.paginator = this.typesPaginator;
    }
  }

  @ViewChild('countersPaginator', {static: false}) set CountersPaginator(paginator: MatPaginator) {
    this.countersPaginator = paginator;
    if (this.countersPaginator) {
      this.pageSize = this.countersPaginator.pageSize;
      this.app.setStorage('IndicatorsPageSize', this.countersPaginator.pageSize);
      if (this.countersPaginator.pageIndex > 0) {
        this.paginatorPageIndex = this.countersPaginator.pageIndex;
      }
      this.countersSource.paginator = this.countersPaginator;
    }
  }

  setPage(event) {
    this.app.setStorage('IndicatorsPageSize', event.pageSize);
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/indicators');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getTypes();
        this.getCounters();
        clearInterval(interval);
      }
    }, 100);
  }

  getTypes() {
    this.message = 'Getting Data...';
    this.admin.getAllIndicatorsTypes().then(result => {
      this.typesSource = new MatTableDataSource<IndicatorType>(result);
      this.typesSource.paginator = this.typesPaginator;
      this.message = null;
    });
  }

  upsertType(type?: IndicatorType) {
    this.admin.getRelatedDataIndicatorsTypes().then(result => {
      const dialog = this.app.dialogue('Templates', type ? 'edit_note' : 'add_circle',
        type ? `Edit Indicator Type` : `Create Indicator Type`, null, null, {
          width: '60%',
          Theme: 'accent',
          Submit: type ? 'Save' : 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        CounterType: [type ? type.CounterType : null, Validators.required],
        DatasetType: [type ? type.DatasetType : result.DatasetType[0]],
        IndicatorType: [type ? type.IndicatorType : result.IndicatorType[0]],
        Conditions: [type ? type.Conditions : 'return true;'],
        Configured: [type ? type.Configured : false],
        Fields: [type ? type.Fields : [{Name: 'DateTime', Type: 'datetime', Method: 'JPath', Script: '$.DateTime'}]],
        Groups: [type ? type.Groups : ['DateTime']],
        Counters: [type ? type.Counters : []],
        IsPersonal: [type ? type.IsPersonal : false]
      });
      if (type) {
        dialog.componentInstance.FormGroup.get('CounterType').disable();
      }
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Counter',
            control: 'CounterType'
          }
        ],
        [
          {
            type: 'select',
            label: 'Dataset',
            control: 'DatasetType',
            options: result.DatasetType
          },
          {
            type: 'select',
            label: 'Indicator',
            control: 'IndicatorType',
            options: result.IndicatorType
          }
        ],
        [
          {
            type: 'boolean',
            label: 'Is personal',
            control: 'IsPersonal'
          }
        ],
        [
          {
            type: 'monaco',
            label: 'Conditions:',
            control: 'Conditions',
            options: {
              theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
              language: 'csharp',
              readOnly: false,
              height: '120px'
            }
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const UpsertType = {
            CounterType: type ? type.CounterType : null,
            ...dialog.componentInstance.FormGroup.value
          };
          this.admin.upsertIndicatorsTypes(UpsertType).then(result => {
            if (type) {
              Object.assign(type, result);
            } else {
              this.typesSource = new MatTableDataSource<IndicatorType>(this.typesSource.data.concat(result));
              this.typesSource.paginator = this.typesPaginator;
            }
          });
        }
      });
    });
  }

  cloneType(type: IndicatorType) {
    const dialog = this.app.dialogue('Templates', 'content_copy',
      `Clone Indicator Type`, null, null, {
        width: '60%',
        Theme: 'accent',
        Submit: 'Clone'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      CounterType: [type.CounterType, Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Counter',
          control: 'CounterType'
        },
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpsertType = {
          ...type,
          CounterType: dialog.componentInstance.FormGroup.value.CounterType
        };
        this.admin.upsertIndicatorsTypes(UpsertType).then(result => {
          this.typesSource = new MatTableDataSource<IndicatorType>(this.typesSource.data.concat(result));
          this.typesSource.paginator = this.typesPaginator;
        });
      }
    });
  }

  validateType(type: IndicatorType) {
    this.admin.validateIndicatorsTypes(type.CounterType).then(result => {
      if (result.length > 0) {
        this.app.say('warn', result[0].Code + ': ' + result[0].Description, 100, null, null, 'OK');
        type.Configured = false;
      } else {
        this.app.say('accent', 'Validate Success');
      }
    })
      .catch(error => {
        this.message = error;
      });
  }

  activateType(type: IndicatorType) {
    const Configured = type.Configured;
    this.admin.changeActivityIndicatorsTypes(type.CounterType)
      .then(result => {
        type.Configured = result.Configured;
      })
      .catch(() => {
        type.Configured = Configured;
      });
  }

  editFields(type: IndicatorType) {
    this.admin.getRelatedDataIndicatorsTypes().then(result => {
      const dialog = this.app.dialogue('GroupTemplates', type ? 'edit_note' : 'add_circle', `Fields of Type "${type.CounterType}"`, null, null, {
        width: '60%',
        Theme: 'accent',
        Action: addField,
        ActionLabel: 'Add Filed',
        Submit: 'Save'
      });
      const FormGroups = this.app.formBuilder.group({});
      dialog.componentInstance.FormFields = [];
      type.Fields.forEach((filed, index) => {
        const group = this.app.formBuilder.group(({
          Type: [filed.Type, Validators.required],
          Name: [filed.Name, Validators.required],
          Method: [filed.Method, Validators.required],
          Script: [filed.Script, Validators.required]
        }));
        FormGroups.registerControl(String(index), group);
      });
      dialog.componentInstance.FormFields.push([
          {
            type: 'select',
            label: 'Type',
            control: 'Type',
            options: result.FieldType
          },
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Method',
            control: 'Method',
            options: result.FieldMethodType
          },
          {
            type: 'button',
            label: 'clear',
            control: 'Name',
            action: removeField
          }
        ],
        [
          {
            type: 'monaco',
            label: 'Script:',
            control: 'Script',
            options: {
              theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
              language: 'csharp',
              readOnly: false,
              height: '120px'
            }
          }
        ]);
      dialog.componentInstance.FormGroups = Object.keys(FormGroups.controls).map(value => FormGroups.controls[value]);

      function removeField(group: FormGroup, index: number): void {
        dialog.componentInstance.FormGroups.forEach((item, i) => {
          if (i === index && dialog.componentInstance.FormGroups.length > 1 && group.get('Name').value !== 'DateTime') {
            dialog.componentInstance.FormGroups.splice(i, 1);
          }
        });
      }

      function addField(formBuilder: FormBuilder): void {
        dialog.componentInstance.FormGroups.push(formBuilder.group({
          Name: [null, Validators.required],
          Type: [null, Validators.required],
          Method: [null, Validators.required],
          Script: [null, Validators.required]
        }));
      }

      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          type.Fields = dialog.componentInstance.FormGroups.map(item => {
            return {
              Type: item.get('Type').value,
              Name: item.get('Name').value,
              Method: item.get('Method').value,
              Script: item.get('Script').value
            };
          });
          this.admin.upsertIndicatorsTypes(type).then(result => {
            if (type) {
              Object.assign(type, result);
            } else {
              this.typesSource = new MatTableDataSource<IndicatorType>(this.typesSource.data.concat(result));
              this.typesSource.paginator = this.typesPaginator;
            }
          });
        }
      });
    });
  }

  editGroups(type: IndicatorType) {
    const dialog = this.app.dialogue('Templates', type ? 'edit_note' : 'add_circle', `Groups of Type "${type.CounterType}"`, null, null, {
      width: '60%',
      Theme: 'accent',
      Submit: 'Save'
    });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Groups: [type.Groups]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Groups',
          control: 'Groups',
          multiple: true,
          options: type.AllFields,
          prop: 'Name'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        type.Groups = dialog.componentInstance.FormGroup.value.Groups;
        this.admin.upsertIndicatorsTypes(type).then(result => {
          if (type) {
            Object.assign(type, result);
          } else {
            this.typesSource = new MatTableDataSource<IndicatorType>(this.typesSource.data.concat(result));
            this.typesSource.paginator = this.typesPaginator;
          }
        });
      }
    });
  }

  editCounters(type: IndicatorType) {
    const dialog = this.app.dialogue('Templates', type ? 'edit_note' : 'add_circle', `Counters of Type "${type.CounterType}"`, null, null, {
      width: '60%',
      Theme: 'accent',
      Submit: 'Save'
    });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Counters: [type.Counters]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Counters',
          control: 'Counters',
          multiple: true,
          options: type.AllFields,
          prop: 'Name'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        type.Counters = dialog.componentInstance.FormGroup.value.Counters;
        this.admin.upsertIndicatorsTypes(type).then(result => {
          if (type) {
            Object.assign(type, result);
          } else {
            this.typesSource = new MatTableDataSource<IndicatorType>(this.typesSource.data.concat(result));
            this.typesSource.paginator = this.typesPaginator;
          }
        });
      }
    });
  }

  getCounters() {
    this.message = 'Getting Data...';
    this.admin.getAllIndicatorsCounters(this.IncludeDisabledCounters).then(result => {
      result.forEach(item => item.DateTime = item.DateTime ? new Date(item.DateTime).toLocaleString('RU') : null);
      this.countersSource = new MatTableDataSource<IndicatorCounter>(result);
      this.countersSource.paginator = this.countersPaginator;
      this.message = null;
    });
  }

  upsertCounter(counter?: IndicatorCounter) {
    this.admin.getRelatedDataIndicatorsCounters().then(result => {
      const dialog = this.app.dialogue('Templates', counter ? 'edit_note' : 'add_circle',
        counter ? `Edit Indicator Counter` : `Create Indicator Counter`, null, null, {
          width: '60%',
          Theme: 'accent',
          Submit: counter ? 'Save' : 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Id: [counter ? counter.Id : null],
        Name: [counter ? counter.Name : null, Validators.required],
        CounterType: [counter ? counter.CounterType : null, Validators.required],
        SpanType: [counter ? counter.Span : null, Validators.required],
        TimeZoneId: [counter ? counter.TimeZoneId : null, Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Counter',
            control: 'CounterType',
            options: result.CounterTypes
          }
        ],
        [
          {
            type: 'select',
            label: 'Span',
            control: 'SpanType',
            options: result.SpanType
          },
          {
            type: 'select',
            label: 'Time Zone',
            control: 'TimeZoneId',
            options: result.TimeZoneIds.filter(item => item.UtcOffset).map(item => ({
              ...item,
              UtcOffset: item.UtcOffset < 0 ? '+' + item.UtcOffset : item.UtcOffset
            }))
              .sort((a, b) => {
                const aTimeZone = +a.UtcOffset.replace(':', '');
                const bTimeZone = +b.UtcOffset.replace(':', '');
                const aCountry = a.DisplayName;
                const bCountry = b.DisplayName;
                if (aTimeZone == bTimeZone) {
                  return ('' + aCountry).localeCompare(bCountry);
                } else {
                  return (aTimeZone < bTimeZone) ? -1 : 1;
                }
              }).map(item => ({TimeZone: '(UTC ' + (item.UtcOffset) + ')' as string, Country: item.DisplayName, Id: item.Id}))
            ,
            prop: 'Id',
            propName: 'Country',
            withoutDash: true,
            searchable: true
          },
        ]
      ];
      if (counter) {
        dialog.componentInstance.FormGroup.get('CounterType').disable();
      }

      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const UpsertCounter = {
            ...dialog.componentInstance.FormGroup.value,
          } as IndicatorCounter;
          this.admin.upsertIndicatorsCounters(UpsertCounter).then(result => {
            result.DateTime = result.DateTime ? new Date(result.DateTime).toLocaleString('RU') : null;
            if (counter) {
              Object.assign(counter, result);
            } else {
              this.countersSource = new MatTableDataSource<IndicatorCounter>(this.countersSource.data.concat(result));
              this.countersSource.paginator = this.countersPaginator;
            }
          });
        }
      });
    });
  }

  activateCounter(counter: IndicatorCounter) {
    const Enabled = counter.Enabled;
    this.admin.changeActivityIndicatorsCounters(counter.Id)
      .then(result => {
        counter.Enabled = result.Enabled;
      })
      .catch(() => {
        counter.Enabled = Enabled;
      });
  }

  applyFilter(event: Event, source) {
    const filterValue = (event.target as HTMLInputElement).value;
    source.filter = filterValue.trim().toLowerCase();
    if (source.paginator) {
      source.paginator.firstPage();
    }
  }
}
