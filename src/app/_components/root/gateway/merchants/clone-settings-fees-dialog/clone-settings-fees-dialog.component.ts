import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatPaginator} from '@angular/material/paginator';
import {Setting, SettingRow} from './setting.row';

interface CloneSettingsFeesDialogComponentData {
  MercId: number,
  AuthId: number;
}

interface RelatedData {
  Merchants: Merchant[],
  Settings: Setting[]
}

interface Merchant {
  Id: number,
  Name: string,
  Auths: Auth[]
}

interface Auth {
  Id: number,
  Name: string
}


@Component({
  selector: 'app-clone-settings-fees-dialog',
  templateUrl: './clone-settings-fees-dialog.component.html',
  styleUrls: ['./clone-settings-fees-dialog.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class CloneSettingsFeesDialogComponent implements OnInit {
  settingsColumns: string[] = ['Select', 'TerminalAccessId', 'OperType', 'Mps', 'Gate', 'Channel', 'Currency', 'Country', 'Action'];
  feeColumns: string[] = ['Select', 'Name', 'Formula'];
  expandedSettings: SettingRow[];
  settings: MatTableDataSource<SettingRow>;
  merchants: Merchant[];
  Form: FormGroup;
  paginator: MatPaginator;
  onlyEnabledSettings: boolean;
  showOnlySelected: boolean;
  paginatorPageIndex: number;
  pageSize: number;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<CloneSettingsFeesDialogComponent>,
              public app: AppService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: CloneSettingsFeesDialogComponentData) {
    this.pending = true;
    this.onlyEnabledSettings = true;
    this.settings = new MatTableDataSource<SettingRow>();
    this.merchants = new Array<Merchant>();
    this.expandedSettings = new Array<SettingRow>();
    this.Form = this.formBuilder.group({
      Merchant: [null, Validators.required],
      Auth: [null, Validators.required]
    });
    this.app.getStorage('FeesPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.settings.paginator = this.paginator;
      this.app.setStorage('FeesPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }

  ngOnInit(): void {
    this.getRelatedData();
  }

  getRelatedData() {
    this.pending = true;
    this.admin.getCloneRelatedData({
      OnlyEnabledSettings: this.onlyEnabledSettings,
      MercId: this.data.MercId,
      AuthId: this.data.AuthId
    }).then((relatedData: RelatedData) => {
      this.merchants = relatedData.Merchants;
      this.settings = new MatTableDataSource<SettingRow>(relatedData.Settings.map(x => new SettingRow(x)));
    }).finally(() => this.pending = false);
  }

  allSettingSelected = () => this.settings.filteredData.every(x => x.Selected);

  allFeeSelected = (setting: SettingRow) => setting.Fees.every(x => x.Selected) && setting.Fees.length > 0;

  toggleSettings = () => {
    if (this.allSettingSelected()) {
      this.settings.filteredData.forEach(x => x.toggle(false));
    } else {
      this.settings.filteredData.forEach(x => x.toggle(true));
    }
  };

  toggleFees = (setting: SettingRow) => {
    setting.Selected = true;
    if (this.allFeeSelected(setting)) {
      setting.toggleFees(false);
    } else {
      setting.toggleFees(true);
    }
  };

  expandSetting = (setting: SettingRow | null) => {
    if (this.expandedSetting(setting)) {
      this.expandedSettings = this.expandedSettings.filter(x => x.Id != setting.Id);
    } else {
      this.expandedSettings.push(setting);
    }
  };

  expandedSetting = (setting: SettingRow) => this.expandedSettings.some(x => x.Id == setting.Id);

  expandAll = () => this.expandedSettings = this.settings.data;

  collapseAll = () => this.expandedSettings = new Array<SettingRow>();

  onSubmit() {
    if (this.Form.valid) {
      const data = this.settings.data.filter(x => x.Selected).map(x => ({...x, Fees: x.Fees.filter(x => x.Selected)}));
      if (!data.some(Boolean)) {
        this.app.say('warn', `No Setting selected for clone`, 100, null, null, 'OK');
      } else {
        const {Merchant, Auth} = this.Form.value;
        this.pending = true;
        this.admin.cloneSettings({MercId: Merchant.Id, AuthId: Auth.Id, Settings: data})
          .then(result => this.dialogRef.close(result))
          .catch(this.sayError)
          .finally(() => this.pending = false);
      }
    }
  }

  getSelected = () =>
    this.settings.data.filter(x => x.Selected).map(x => ({...x, Fees: x.Fees.filter(x => x.Selected)}));

  getSelectedCount = () => {
    let settingCount = 0;
    let feesCount = 0;
    this.getSelected().forEach(s => {
      settingCount += 1;
      feesCount += s.Fees.length;
    });
    return `${settingCount} Settings, ${feesCount} Fees`;
  };

  sayError = (error) => this.app.say('warn', 'Error: ' + error, 100, null, null, 'OK');

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('FeesPageSize', this.paginator.pageSize);
  }

  showSelected = () => {
    this.showOnlySelected = !this.showOnlySelected;
    this.applyDataSourceFilter(this.showOnlySelected ? 'selected' : '', this.settings);
  };

  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<any>) {

    dataSource.filterPredicate = (data: SettingRow, filters: string) => {
      if (filters == 'selected') {
        return data.Selected;
      }

      const matchFilter = [];
      const filterArray = filters.split('+');
      const columns = (<any> Object).values(data);

      filterArray.forEach(filter => {
        const customFilter = [];
        columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
        matchFilter.push(customFilter.some(Boolean)); // OR
      });
      return matchFilter.every(Boolean); // AND
    };
    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }

}
