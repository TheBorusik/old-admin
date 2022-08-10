import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, Validators} from '@angular/forms';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {map, startWith} from 'rxjs/operators';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {ReferencesService} from '../../../../_services/references/references.service';

@Component({
  selector: 'app-translate',
  templateUrl: './translate.component.html',
  styleUrls: ['./translate.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class TranslateComponent implements OnInit, AfterViewInit {


  message: string = 'Please enter the values and click the "Get" button';

  SelectedTab: string = 'Keys';
  displayedColumns: string[] = ['Id', 'Application', 'Key', 'Context', 'DefaultValue', 'Action'];
  dataSource = new MatTableDataSource<any>();
  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  ListKeys: {
    Application: string;
    Context: string;
    DefaultValue: string;
    Id: number;
    Key: string;
  }[] = [];


  FormGroup = this.formBuilder.group({
    Id: [null],
    Applications: [null],
    Languages: [null],
    Contexts: [null],
    Key: [null],
    Value: [null],
    DefaultValue: [null],
  });

  Applications: string[] = [];
  Languages: string[] = [];
  Contexts: string[] = [];
  Keys: string[] = [];
  DefaultValues: string[] = [];

  FilteredDefaultValues;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, private references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'translate';
    this.app.getStorage('LocalizationKeysPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('LocalizationKeysPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/translate');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getReferences();
        this.getKeys();
        clearInterval(interval);
      }
    }, 100);
  }

  onPage(paginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('LocalizationKeysPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
    if (!paginator.hasNextPage()) {
      this.getKeys(true);
    }
  }

  getReferences() {
    this.admin.getLocalizationFilterRelatedData().then(result => {
      this.Applications = result.Applications;
      this.Languages = result.Languages;
      this.Contexts = result.Contexts;
      this.Keys = result.Keys;
      this.DefaultValues = result.DefaultValues;
      this.FilteredDefaultValues = this.FormGroup.get('DefaultValue').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._DefaultValues(value) : this.DefaultValues.slice())
        );
    });
  }

  selectTab(type: string) {
    this.dataSource = new MatTableDataSource<any>([]);
    this.SelectedTab = type;
    switch (type) {
      case 'Keys': {
        this.getKeys(false);
        break;
      }
      default : {
        break;
      }
    }
  }

  getKeys(More?: boolean) {
    const Count = this.pageSize + 1;
    let Id = null;
    if (More) {
      if (this.ListKeys.length > 0) {
        Id = this.ListKeys[this.ListKeys.length - 1].Id;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    const Filter = {...this.FormGroup.value};
    this.admin.getLocalizationKeys(Filter, Count, Id).then(result => {
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
      }
      if (More) {
        this.message = null;
        this.ListKeys = this.ListKeys.concat(result);
      } else {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        this.ListKeys = result;
      }
      this.dataSource = new MatTableDataSource<any>(this.ListKeys);
      this.dataSource.paginator = this.paginator;
    });
  }

  addTranslate() {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create New Translate', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    dialog.componentInstance.FormGroup = this.formBuilder.group({
      Application: [null, Validators.required],
      Language: [null, Validators.required],
      Context: [null, Validators.required],
      Key: [null, Validators.required],
      Value: [null, Validators.required]
    });

    const filteredApplications = dialog.componentInstance.FormGroup.get('Application').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Applications(value) : this.Applications.slice())
      );
    const filteredLanguages = dialog.componentInstance.FormGroup.get('Language').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Languages(value) : this.Languages.slice())
      );
    const filteredContexts = dialog.componentInstance.FormGroup.get('Context').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._Contexts(value) : this.Contexts.slice())
      );
    const filteredCDefaultValues = dialog.componentInstance.FormGroup.get('DefaultValue').valueChanges
      .pipe(
        startWith(''),
        map(value => value ? this._DefaultValues(value) : this.DefaultValues.slice())
      );

    dialog.componentInstance.FormFields = [
      [
        {
          type: 'autocomplete',
          label: 'Application',
          control: 'Application',
          options: filteredApplications
        },
        {
          type: 'autocomplete',
          label: 'Language',
          control: 'Language',
          options: filteredLanguages
        },
        {
          type: 'autocomplete',
          label: 'Context',
          control: 'Context',
          options: filteredContexts
        },
      ],
      [
        {
          type: 'input',
          label: 'Key',
          control: 'Key'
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
        const translate = dialog.componentInstance.FormGroup.value;
        console.log(translate);
        // this.admin.createTransactionsCorrection(transactions.OrderId, description).then(() => {
        //   this.getTransactions();
        //   this.app.say('accent', 'Correct Transactions Success');
        // });
      }
    });
  }


  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string) {
    const list = [...this.FormGroup.get(control).value];
    this.removeFirst(list, value);
    this.FormGroup.controls[control].setValue(list);
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  private _Applications(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Applications.filter(value => value.toLowerCase().includes(filterValue));
  }

  private _Languages(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Languages.filter(value => value.toLowerCase().includes(filterValue));
  }

  private _Contexts(value): string[] {
    const filterValue = value.toLowerCase();
    return this.Contexts.filter(item => item.toLowerCase().includes(filterValue));
  }

  private _DefaultValues(value): string[] {
    const filterValue = value.toLowerCase();
    return this.DefaultValues.filter(item => item.toLowerCase().includes(filterValue));
  }
}
