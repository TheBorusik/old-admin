import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FormBuilder, FormGroup} from '@angular/forms';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {animate, state, style, transition, trigger} from '@angular/animations';

interface LocalizationExportDialogData {
  Applications: string[];
  Languages: { Alpha2: string, Name: string }[];
  Contexts: string[];
  Keys: string[];
}

@Component({
  selector: 'app-localization-export-dialog',
  templateUrl: './localization-export-dialog.component.html',
  styleUrls: ['./localization-export-dialog.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class LocalizationExportDialogComponent implements OnInit {
  languagePaginator: MatPaginator;
  languagePaginatorPageIndex: number;
  languagePageSize: number;

  localizationPaginator: MatPaginator;
  localizationPaginatorPageIndex: number;
  localizationPageSize: number;
  LanguageColumns = ['Language', 'Translated', 'NotTranslated'];
  LocalizationColumns = ['Application', 'Context', 'KeyId', 'Key', 'Translation', 'Translated'];
  ExpandedLanguage: any;
  FilterForm: FormGroup;
  LanguageSource: MatTableDataSource<any>;
  LocalizationSource: MatTableDataSource<any>;
  pending: boolean;

  constructor(public formBuilder: FormBuilder,
              public app: AppService,
              public admin: AdminAreaService,
              public dialogRef: MatDialogRef<LocalizationExportDialogComponent>,
              @Inject(MAT_DIALOG_DATA) public data: LocalizationExportDialogData
  ) {
    this.pending = true;
    this.FilterForm = this.formBuilder.group({
      Languages: [],
      Applications: [],
      Contexts: [],
      Keys: [],
      View: ['All']
    });
    this.LanguageSource = new MatTableDataSource<any>();
    this.LocalizationSource = new MatTableDataSource<any>();

    this.app.getStorage('LanguageExportPageSize').then(result => {
      this.languagePageSize = result ? Number(result) : 10;
    });
    this.app.getStorage('LocalizationExportPageSize').then(result => {
      this.localizationPageSize = result ? Number(result) : 10;
    });

    this.FilterForm.valueChanges.subscribe(values => {
      this.applyLanguageSourceFilter(values);
    });
  }

  @ViewChild('language_paginator', {static: false}) set LanguagePaginator(paginator: MatPaginator) {
    this.languagePaginator = paginator;
    if (this.languagePaginator) {
      this.languagePageSize = this.languagePaginator.pageSize;
      this.LanguageSource.paginator = this.languagePaginator;
      this.app.setStorage('LanguageExportPageSize', this.languagePaginator.pageSize);
      if (this.languagePaginator.pageIndex > 0) {
        this.languagePaginatorPageIndex = this.languagePaginator.pageIndex;
      }
    }
  }

  @ViewChild('localization_paginator', {static: false}) set LocalizationPaginator(paginator: MatPaginator) {
    this.localizationPaginator = paginator;
    if (this.localizationPaginator) {
      this.localizationPageSize = this.localizationPaginator.pageSize;
      this.LocalizationSource.paginator = this.localizationPaginator;
      this.app.setStorage('LocalizationExportPageSize', this.localizationPaginator.pageSize);
      if (this.localizationPaginator.pageIndex > 0) {
        this.localizationPaginatorPageIndex = this.localizationPaginator.pageIndex;
      }
    }
  }

  setPageSize() {
    this.languagePageSize = this.languagePaginator.pageSize;
    this.app.setStorage('LanguageExportPageSize', this.languagePaginator.pageSize);
    this.localizationPageSize = this.localizationPaginator.pageSize;
    this.app.setStorage('LocalizationExportPageSize', this.localizationPaginator.pageSize);
  }

  ngOnInit(): void {
    this.admin.exportLocalizationTranslates().then((result: { Localizations: any[] }) => {
      this.ExpandedLanguage = null;
      this.LanguageSource.data = result.Localizations;
      this.pending = false;
    });
    this.LanguageSource.filterPredicate = this.languageFilter;
    this.LocalizationSource.filterPredicate = this.localizationFilter;
  }

  languageFilter(data: any, filters: string) {
    const {languages} = JSON.parse(filters);
    if (languages && languages.length == 0) {
      return true;
    }
    return languages.some(language => data['Language'].includes(language['Alpha2']));
  };

  localizationFilter(data: any, filters: string) {
    const {applications, contexts, keys, view} = JSON.parse(filters);
    if (view === 'NotTranslated' && data['Translated']) {
      return false;
    }
    if (view === 'Translated' && !data['Translated']) {
      return false;
    }
    if (applications && applications.length > 0 && !applications.some(x => data['Application'] === x)) {
      return false;
    }
    if (contexts && contexts.length > 0 && !contexts.some(x => data['Context'] === x)) {
      return false;
    }
    if (keys && keys.length > 0 && !keys.some(x => data['Key'] === x)) {
      return false;
    }

    return true;
  };

  onChipRemove(value: any, control: string, formGroup: FormGroup) {
    const list = [...formGroup.get(control).value];
    formGroup.controls[control].setValue(list.filter(x => x != value));
  }

  display(value: any, names: string[]) {
    return names == null ? value : names.map(x => value[x]).join(' : ');
  }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  expandLanguage(language: any) {
    this.ExpandedLanguage = language;
    this.LocalizationSource.data = language.Values;
  }

  getLanguage(alpha2: string) {
    return this.data.Languages.find(x => x.Alpha2 === alpha2).Name;
  }

  applyLanguageSourceFilter(filterValues: any) {
    const {Languages, Applications, Contexts, Keys, View} = filterValues;
    this.LanguageSource.filter = JSON.stringify({languages: Languages});
    this.LocalizationSource.filter = JSON.stringify({
      applications: Applications,
      contexts: Contexts,
      keys: Keys,
      view: View
    });
  }

  export() {
    const {Applications, Contexts, Keys, View} = this.FilterForm.value;
    const filters = JSON.stringify({
      applications: Applications,
      contexts: Contexts,
      keys: Keys,
      view: View
    });

    const localizations = this.LanguageSource.filteredData
      .reduce((res, cur) => res.concat(cur.Values.filter(x => this.localizationFilter(x, filters))), [])
      .reduce((res, x) => {
        res.push({
          Language: x['Language'],
          Application: x['Application'],
          Context: x['Context'],
          KeyId: x['KeyId'],
          Key: x['Key'],
          Translation: x['Translation'],
          Translated: x['Translated'],
        });
        return res;

      }, []);
    this.app.exportAsExcelFile(localizations, 'Localizations');

    this.dialogRef.close();
  }
}
