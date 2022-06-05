import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, IndicatorCounter, IndicatorType} from '../../../../_services/admin-area/admin-area.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {Validators} from '@angular/forms';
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

  typesColumns: string[] = ['CounterType', 'DatasetType', 'IndicatorType', 'Conditions', 'Span', 'Configured', 'Fields', 'Groups', 'Counters', 'Action'];
  countersColumns: string[] = ['Id', 'Name', 'CounterType', 'MercId', 'RouteId', 'RuleId', 'DateTime', 'Action'];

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
    const dialog = this.app.dialogue('Templates', type ? 'edit_note' : 'add_circle',
      type ? `Edit Indicator Type` : `Create Indicator Type`, null, null, {
        width: '60%',
        Theme: 'accent',
        Submit: type ? 'Save' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      CounterType: [type ? type.CounterType : null, Validators.required],
      DatasetType: [type ? type.DatasetType : null],
      IndicatorType: [type ? type.IndicatorType : null],
      Conditions: [type ? type.Conditions : null],
      Span: [type ? type.Span : null],
      Configured: [type ? type.Configured : null],
      Fields: [type ? JSON.stringify(type.Fields, null, 2) : '[]'],
      Groups: [type ? JSON.stringify(type.Groups, null, 2) : '[]'],
      Counters: [type ? JSON.stringify(type.Counters, null, 2) : '[]']
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Counter',
          control: 'CounterType'
        },
        {
          type: 'input',
          label: 'Dataset',
          control: 'DatasetType'
        },
        {
          type: 'input',
          label: 'Indicator',
          control: 'IndicatorType'
        },
        {
          type: 'input',
          label: 'Conditions',
          control: 'Conditions'
        },
        {
          type: 'input',
          label: 'Span',
          control: 'Span'
        },
      ],
      [
        {
          type: 'boolean',
          label: 'Configured',
          control: 'Configured',
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Fields:',
          control: 'Fields'
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Groups:',
          control: 'Groups'
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Counters:',
          control: 'Counters'
        }
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpsertType = {
          ...dialog.componentInstance.FormGroup.value
        } as IndicatorType;
        UpsertType.Fields = JSON.parse(UpsertType.Fields);
        UpsertType.Groups = JSON.parse(UpsertType.Groups);
        UpsertType.Counters = JSON.parse(UpsertType.Counters);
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
  }

  getCounters() {
    this.message = 'Getting Data...';
    this.admin.getAllIndicatorsCounters(this.IncludeDisabledCounters).then(result => {
      result.forEach(item => item.DateTime = new Date(item.DateTime).toLocaleString('RU'));
      this.countersSource = new MatTableDataSource<IndicatorCounter>(result);
      this.countersSource.paginator = this.countersPaginator;
      this.message = null;
    });
  }

  upsertCounter(counter?: IndicatorCounter) {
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

      MercId: [counter ? counter.MercId : null, Validators.required],
      RouteId: [counter ? counter.RouteId : null],
      RuleId: [counter ? counter.RuleId : null],

      Enabled: [counter ? counter.Enabled : true, Validators.required],
      IsGlobal: [counter ? counter.IsGlobal : true, Validators.required]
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
          options: this.typesSource.data.map(item => item.CounterType)
        }
      ],
      [
        {
          type: 'number',
          label: 'Merchant ID',
          control: 'MercId'
        },
        {
          type: 'number',
          label: 'Route ID',
          control: 'RouteId'
        },
        {
          type: 'number',
          label: 'Rule ID',
          control: 'RuleId'
        },
      ],
      [
        {
          type: 'select',
          label: 'Enabled',
          control: 'Enabled',
          options: [true, false]
        },
        {
          type: 'select',
          label: 'Is Global',
          control: 'IsGlobal',
          options: [true, false]
        },
      ],
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpsertCounter = {
          ...dialog.componentInstance.FormGroup.value
        } as IndicatorCounter;
        this.admin.upsertIndicatorsCounters(UpsertCounter).then(result => {
          result.DateTime = new Date(result.DateTime).toLocaleString('RU');
          if (counter) {
            Object.assign(counter, result);
          } else {
            this.countersSource = new MatTableDataSource<IndicatorCounter>(this.countersSource.data.concat(result));
            this.countersSource.paginator = this.countersPaginator;
          }
        });
      }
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
