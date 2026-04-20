import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {map, startWith} from 'rxjs/operators';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatDialog} from '@angular/material/dialog';
import {LocalizationExportDialogComponent} from './localization-export-dialog/localization-export-dialog.component';
import {LocalizationImportDialogComponent} from './localization-import-dialog/localization-import-dialog.component';

export interface Translate {
  Application: 'TranslateService';
  Context: 'COMMON';
  DefaultValue: 'App Translate Service';
  Id: 24;
  Key: 'Name';
  KeyId: 11;
  Language: 'ru';
  Value: 'Служба перевода приложений';
}

export interface Key {
  Application: 'TranslateService';
  Context: 'COMMON';
  DefaultValue: 'App Translate Service';
  Id: 24;
  Key: 'Name';
}

@Component({
  selector: 'app-localization',
  templateUrl: './localization.component.html',
  styleUrls: ['./localization.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class LocalizationComponent implements AfterViewInit {
  message: string;
  dataSource = new MatTableDataSource<any>();
  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;
  selectIndex: number;

  ListKeys: {
    Application: string;
    Context: string;
    DefaultValue: string;
    Id: number;
    Key: string;
  }[] = [];

  ListTranslations: {
    Application: string;
    Context: string;
    DefaultValue: string;
    Id: number;
    Key: string;
  }[] = [];

  TranslateFormGroup = this.formBuilder.group({
    Applications: [null],
    Languages: [null],
    Contexts: [null],
    Key: [null],
    Value: [null],
    DefaultValue: [null],
  });

  KeyFormGroup = this.formBuilder.group({
    Applications: [null],
    Contexts: [null],
    Key: [null],
    DefaultValue: [null]
  });

  Applications: string[] = [];
  Languages: { Alpha2: string, Name: string }[] = [];
  Contexts: string[] = [];
  Keys: string[] = [];
  DefaultValues: string[] = [];

  FilteredDefaultValues;
  FilteredKeys;

  constructor(private formBuilder: FormBuilder, public app: AppService, public admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'localization';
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

  ngAfterViewInit() {
    this.app.navigate('home/references/localization');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.selectTab(0);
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
      switch (this.selectIndex) {
        case 0: {
          this.getTranslations(true);
          break;
        }
        case 1 : {
          this.getKeys(true);
          break;
        }
        default: {
          break;
        }
      }
    }
  }

  selectTab(index: number) {
    this.dataSource = new MatTableDataSource<any>([]);
    this.selectIndex = index;
    switch (index) {
      case 0: {
        this.getTranslateReferences();
        this.getTranslations();
        break;
      }
      case 1 : {
        this.getKeyReferences();
        this.getKeys();
        break;
      }
      default: {
        break;
      }
    }
  }

  getKeyReferences() {
    this.admin.getKeyFilterRelatedData().then(result => {
      this.Applications = result.Applications;
      this.Contexts = result.Contexts;
      this.Keys = result.Keys;
      this.DefaultValues = result.DefaultValues;
      this.FilteredDefaultValues = this.KeyFormGroup.get('DefaultValue').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, this.DefaultValues) : this.DefaultValues.slice())
        );
      this.FilteredKeys = this.KeyFormGroup.get('Key').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, this.Keys) : this.Keys.slice())
        );
    });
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
    const Filter = {...this.KeyFormGroup.value} as { Key: string, Value: string, DefaultValue: string, Applications: string[], Contexts: string[], Languages: string[] };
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

  addKey() {
    this.admin.getKeyAddRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create New Localization Key', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.formBuilder.group({
        Application: [null, Validators.required],
        Context: [null, Validators.required],
        Key: [null, Validators.required],
        DefaultValue: [null, Validators.required]
      });

      const filteredApplications = dialog.componentInstance.FormGroup.get('Application').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Applications) : result.Applications.slice())
        );
      const filteredKeys = dialog.componentInstance.FormGroup.get('Key').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Keys) : result.Keys.slice())
        );
      const filteredContexts = dialog.componentInstance.FormGroup.get('Context').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Contexts) : result.Contexts.slice())
        );
      const filteredDefaultValues = dialog.componentInstance.FormGroup.get('DefaultValue').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.DefaultValues) : result.DefaultValues.slice())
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
            label: 'Context',
            control: 'Context',
            upperCase: true,
            options: filteredContexts
          },
          {
            type: 'autocomplete',
            label: 'Key',
            control: 'Key',
            options: filteredKeys
          },
        ],
        [
          {
            type: 'autocomplete',
            label: 'DefaultValue',
            control: 'DefaultValue',
            options: filteredDefaultValues
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const key = {...dialog.componentInstance.FormGroup.value};
          this.admin.addLocalizationKey(key.Application, key.Key, key.Context, key.DefaultValue).then(() => {
            this.getKeyReferences();
            this.getKeys();
            this.app.say('accent', 'Localization Key Created');
          });
        }
      });
    });
  }

  editKey(key: Key) {
    this.admin.getKeyUpdateRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'edit_note',
        'Edit Localization Key', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.formBuilder.group({
        Id: [null, Validators.required],
        Application: [null, Validators.required],
        Context: [null, Validators.required],
        Key: [null, Validators.required],
        DefaultValue: [null, Validators.required]
      });

      const filteredApplications = dialog.componentInstance.FormGroup.get('Application').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Applications) : result.Applications.slice())
        );
      const filteredKeys = dialog.componentInstance.FormGroup.get('Key').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Keys) : result.Keys.slice())
        );
      const filteredContexts = dialog.componentInstance.FormGroup.get('Context').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Contexts) : result.Contexts.slice())
        );
      const filteredDefaultValues = dialog.componentInstance.FormGroup.get('DefaultValue').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.DefaultValues) : result.DefaultValues.slice())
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
            label: 'Context',
            control: 'Context',
            upperCase: true,
            options: filteredContexts
          },
          {
            type: 'autocomplete',
            label: 'Key',
            control: 'Key',
            options: filteredKeys
          },
        ],
        [
          {
            type: 'autocomplete',
            label: 'DefaultValue',
            control: 'DefaultValue',
            options: filteredDefaultValues
          }
        ]
      ];
      dialog.componentInstance.FormGroup.get('Id').setValue(key.Id);
      dialog.componentInstance.FormGroup.get('Application').setValue(key.Application);
      dialog.componentInstance.FormGroup.get('Context').setValue(key.Context);
      dialog.componentInstance.FormGroup.get('Key').setValue(key.Key);
      dialog.componentInstance.FormGroup.get('DefaultValue').setValue(key.DefaultValue);
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const form = {...dialog.componentInstance.FormGroup.value};
          this.admin.updateLocalizationKey(key.Id, form.Application, form.Key, form.Context, form.DefaultValue).then(result => {
            Object.assign(key, result);
            this.app.say('accent', 'Localization Key Updated');
          });
        }
      });
    });
  }

  deleteKey(key: Key) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Key "${key.Application}.${key.Context}.${key.Key}" ?`, 'ATTENTION! All linked Translations will be deleted!',
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteLocalizationKey(key.Id)
          .then(() => {
            this.ListKeys.forEach((item, i) => {
              if (item.Id === key.Id) {
                this.ListKeys.splice(i, 1);
              }
            });
            this.dataSource = new MatTableDataSource<any>(this.ListKeys);
            this.dataSource.paginator = this.paginator;
            this.app.say('accent', ` Key Deleted`);
          })
          .catch(() => {
          });
      }
    });
  }

  getTranslateReferences() {
    this.admin.getTranslateFilterRelatedData().then(result => {
      this.Applications = result.Applications;
      this.Languages = result.Languages;
      this.Contexts = result.Contexts;
      this.Keys = result.Keys;
      this.DefaultValues = result.DefaultValues;
      this.FilteredDefaultValues = this.TranslateFormGroup.get('DefaultValue').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, this.DefaultValues) : this.DefaultValues.slice())
        );
      this.FilteredKeys = this.KeyFormGroup.get('Key').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, this.Keys) : this.Keys.slice())
        );
    });
  }

  getTranslations(More?: boolean) {
    const Count = this.pageSize + 1;
    let Id = null;
    if (More) {
      if (this.ListTranslations.length > 0) {
        Id = this.ListTranslations[this.ListTranslations.length - 1].Id;
      }
    } else {
      this.paginatorPageIndex = 0;
    }
    const Filter = {...this.TranslateFormGroup.value} as { Key: string, Value: string, DefaultValue: string, Applications: string[], Contexts: string[], Languages: string[] };
    this.admin.getLocalizationTranslate(Filter, Count, Id).then(result => {
      if (result.length <= 0) {
        this.app.say('accent', 'No more entries');
      } else {
        result.forEach(item => {
          item.Language = this.Languages.find(value => value.Alpha2 === item.Language).Name;
        });
      }
      if (More) {
        this.message = null;
        this.ListTranslations = this.ListTranslations.concat(result);
      } else {
        this.message = result.length <= 0 ? 'No Data. Please enter other values' : null;
        this.ListTranslations = result;
      }
      this.dataSource = new MatTableDataSource<any>(this.ListTranslations);
      this.dataSource.paginator = this.paginator;
    });
  }

  addTranslate() {
    this.admin.getTranslateAddRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create New Translate', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.formBuilder.group({
        Application: [null, Validators.required],
        Context: [null, Validators.required],
        Key: [null, Validators.required],
        Language: [null, Validators.required],
        Value: [null, Validators.required],
      });
      const filteredContext = dialog.componentInstance.FormGroup.get('Application').valueChanges.pipe(
        startWith(''),
        map(value => value ? result.LocalizationView.find(x => x.Application === value).Contexts.map(y => y.Context) : [])
      );
      const filteredKey = dialog.componentInstance.FormGroup.get('Context').valueChanges.pipe(
        startWith(''),
        map(value => value ? result.LocalizationView.find(x => x.Application === dialog.componentInstance.FormGroup.get('Application').value)
          .Contexts.find(y => y.Context === value).Keys.map(x => x.Key) : [])
      );
      const filteredLanguages = dialog.componentInstance.FormGroup.get('Language').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Languages.map(value => value.Name)) : result.Languages.map(value => value.Name).slice())
        );

      let Application;
      let Context;
      let KeyId;
      let Language;
      dialog.componentInstance.FormGroup.get('Application').valueChanges.subscribe(value => {
        Application = result.LocalizationView.find(x => x.Application === value);
        dialog.componentInstance.FormGroup.get('Context').setValue(null);
      });
      dialog.componentInstance.FormGroup.get('Context').valueChanges.subscribe(value => {
        Context = Application?.Contexts.find(x => x.Context === value);
        dialog.componentInstance.FormGroup.get('Key').setValue(null);
      });
      dialog.componentInstance.FormGroup.get('Key').valueChanges.subscribe(value => {
        KeyId = Context?.Keys.find(x => x.Key === value)?.Id;
      });
      dialog.componentInstance.FormGroup.get('Language').valueChanges.subscribe(value => {
        Language = this.Languages.find(x => x.Name === value)?.Alpha2;
      });

      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Application',
            control: 'Application',
            options: result.LocalizationView.map(value => value.Application)
          },
          {
            type: 'select',
            label: 'Context',
            control: 'Context',
            options: filteredContext,
            async: true
          },
          {
            type: 'select',
            label: 'Key',
            control: 'Key',
            options: filteredKey,
            async: true
          },
        ],
        [
          {
            type: 'autocomplete',
            label: 'Language',
            control: 'Language',
            options: filteredLanguages
          },
          {
            type: 'input',
            label: 'Value',
            control: 'Value'
          },
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.admin.addLocalizationTranslate(KeyId, Language, dialog.componentInstance.FormGroup.get('Value').value).then(() => {
            this.getTranslateReferences();
            this.getTranslations();
            this.app.say('accent', 'Localization Translate Created');
          });
        }
      });
    });
  }

  editTranslate(translate: Translate) {
    this.admin.getTranslateUpdateRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'edit_note',
        'Edit Translate', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.formBuilder.group({
        Application: [null, Validators.required],
        Context: [null, Validators.required],
        Key: [null, Validators.required],
        Language: [null, Validators.required],
        Value: [null, Validators.required],
      });
      const filteredContext = dialog.componentInstance.FormGroup.get('Application').valueChanges.pipe(
        startWith(''),
        map(value => value ? result.LocalizationView.find(x => x.Application === value).Contexts.map(y => y.Context) : result.LocalizationView.find(x => x.Application === translate.Application).Contexts.map(y => y.Context))
      );
      const filteredKey = dialog.componentInstance.FormGroup.get('Context').valueChanges.pipe(
        startWith(''),
        map(value => value ? result.LocalizationView.find(x => x.Application === dialog.componentInstance.FormGroup.get('Application').value)
          .Contexts.find(y => y.Context === value).Keys.map(x => x.Key) : result.LocalizationView.find(x => x.Application === translate.Application)
          .Contexts.find(y => y.Context === translate.Context).Keys.map(x => x.Key))
      );
      const filteredLanguages = dialog.componentInstance.FormGroup.get('Language').valueChanges
        .pipe(
          startWith(''),
          map(value => value ? this._Values(value, result.Languages.map(value => value.Name)) : result.Languages.map(value => value.Name).slice())
        );

      let Application;
      let Context;
      let KeyId;
      let Language;
      dialog.componentInstance.FormGroup.get('Application').valueChanges.subscribe(value => {
        Application = result.LocalizationView.find(x => x.Application === value);
        dialog.componentInstance.FormGroup.get('Context').setValue(null);
      });
      dialog.componentInstance.FormGroup.get('Context').valueChanges.subscribe(value => {
        Context = Application?.Contexts.find(x => x.Context === value);
        dialog.componentInstance.FormGroup.get('Key').setValue(null);
      });
      dialog.componentInstance.FormGroup.get('Key').valueChanges.subscribe(value => {
        KeyId = Context?.Keys.find(x => x.Key === value)?.Id;
      });
      dialog.componentInstance.FormGroup.get('Language').valueChanges.subscribe(value => {
        Language = this.Languages.find(x => x.Name === value)?.Alpha2;
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Application',
            control: 'Application',
            options: result.LocalizationView.map(value => value.Application)
          },
          {
            type: 'select',
            label: 'Context',
            control: 'Context',
            options: filteredContext,
            async: true
          },
          {
            type: 'select',
            label: 'Key',
            control: 'Key',
            options: filteredKey,
            async: true
          },
        ],
        [
          {
            type: 'autocomplete',
            label: 'Language',
            control: 'Language',
            options: filteredLanguages
          },
          {
            type: 'input',
            label: 'Value',
            control: 'Value'
          },
        ]
      ];
      dialog.componentInstance.FormGroup.get('Application').setValue(translate.Application);
      dialog.componentInstance.FormGroup.get('Context').setValue(translate.Context);
      dialog.componentInstance.FormGroup.get('Key').setValue(translate.Key);
      dialog.componentInstance.FormGroup.get('Language').setValue(translate.Language);
      dialog.componentInstance.FormGroup.get('Value').setValue(translate.Value);
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const form = {...dialog.componentInstance.FormGroup.value};
          this.admin.updateLocalizationTranslate(translate.Id, KeyId, Language, form.Value).then(result => {
            result.Language = this.Languages.find(value => value.Alpha2 === result.Language).Name;
            Object.assign(translate, result);
            this.app.say('accent', 'Localization Translate Updated');
          });
        }
      });
    });
  }

  deleteTranslate(translate: Translate) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to delete a Translate "${translate.Application}.${translate.Context}.${translate.Key}" - ${translate.Language}: ${translate.Value} ?`, null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteLocalizationTranslate(translate.Id)
          .then(() => {
            this.ListTranslations.forEach((item, i) => {
              if (item.Id === translate.Id) {
                this.ListTranslations.splice(i, 1);
              }
            });
            this.dataSource = new MatTableDataSource<any>(this.ListTranslations);
            this.dataSource.paginator = this.paginator;
            this.app.say('accent', ` Translate Deleted`);
          })
          .catch(() => {
          });
      }
    });
  }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string, FormGroup: FormGroup) {
    const list = [...FormGroup.get(control).value];
    this.removeFirst(list, value);
    FormGroup.controls[control].setValue(list);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  showExportDialog() {
    this.dialog.open(LocalizationExportDialogComponent, {
      width: '70vw',
      height: '90vh',
      panelClass: 'dialog',
      data: {
        Languages: this.Languages,
        Applications: this.Applications,
        Contexts: this.Contexts,
        Keys: this.Keys
      }
    });
  }

  showImportDialog() {
    this.dialog.open(LocalizationImportDialogComponent, {
      width: '70vw',
      height: '90vh',
      panelClass: 'dialog',
      data: {
        Languages: this.Languages,
        Applications: this.Applications,
        Contexts: this.Contexts,
        Keys: this.Keys
      }
    });
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

  private _Values(value: any, array: any[]): string[] {
    const filterValue = value.toLowerCase();
    return array.filter(item => item.toLowerCase().includes(filterValue));
  }
}
