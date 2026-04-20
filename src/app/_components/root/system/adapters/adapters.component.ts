import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {
  AdapterConfiguration,
  AdapterHealth,
  AdapterType,
  FieldInfo,
  ObserverService,
  Section,
  Table
} from '../../../../_services/observer/observer.service';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {MatPaginator} from '@angular/material/paginator';
import {FormGroup, Validators} from '@angular/forms';
import {Filed} from '../../../app-dialog/app-dialog.component';

@Component({
  selector: 'app-services',
  templateUrl: './adapters.component.html',
  styleUrls: ['./adapters.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})

export class AdaptersComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Contour', 'Type', 'AdapterVersion', 'SalVersion', 'StartTime', 'DownTime', 'LastStateUpdateTime', 'State', 'Action'];
  servicesDataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
  typesDataSource = new MatTableDataSource<AdapterType>(this.observer.SYSTEM_TYPES_DATA);

  BaseSections: Section[] = [];
  BaseFilteredSections: Section[] = [];
  SelectedSection?: Section;
  CompleteData?: any;
  AutoUpdateSection: boolean;

  tableDisplayedColumn: string[] = [];
  tableDataSource = new MatTableDataSource<any>();
  SelectTableMeta: FieldInfo[] | null;
  SelectedTable: Table;
  Tables: Table[];

  @ViewChild('servicesPaginator', {static: false}) servicesPaginator: MatPaginator;
  @ViewChild('typesPaginator', {static: false}) typesPaginator: MatPaginator;
  @ViewChild('tableDataPaginator', {static: false}) tableDataPaginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) set Sort(sort: MatSort) {
    if (sort) {
      this.servicesDataSource.sort = sort;
      this.app.dataSort(this.servicesDataSource);
    }
  }

  defaultCodeEditorText = '{\n\tCreateSection: "Push \'Add Section\' Button"\n}';
  message: string;

  constructor(public app: AppService, public observer: ObserverService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'adapters';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/adapters');
    this.app.getStorage('AutoUpdateSection').then(result => {
      this.AutoUpdateSection = result === 'true';
    });
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAdapterHealth();
        this.servicesDataSource.paginator = this.servicesPaginator;
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(Type: any) {
    const type: string = Type.replaceAll(' ', '_');
    switch (type) {
      case 'configuration': {
        this.getAdapterTypes();
        break;
      }
      case 'base_sections': {
        this.getBaseSections();
        break;
      }
      case 'table_data': {
        this.getTables();
        break;
      }
      default : {
        this.getAdapterHealth();
        break;
      }
    }
  }

  getAdapterHealth() {
    this.message = 'Getting Services...';
    this.observer.getSystemServices().then((result: AdapterHealth[]) => {
      this.observer.SYSTEM_SERVICES_DATA = result;
      this.servicesDataSource.data = this.observer.SYSTEM_SERVICES_DATA;
      this.servicesDataSource.paginator = this.servicesPaginator;
      this.message = null;
    }).catch(() => {
    });
  }

  deleteAdapterHealth(service: AdapterHealth) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete service record "' + service.Type + ' (' + service.Name + ')" ?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteAdapterHealth(service).then(result => {
          if (result === 'Success') {
            this.observer.SYSTEM_SERVICES_DATA.forEach((item, i) => {
              if (item === service) {
                this.observer.SYSTEM_SERVICES_DATA.splice(i, 1);
                this.servicesDataSource.data = this.observer.SYSTEM_SERVICES_DATA;
              }
            });
          }
        }).catch(() => {
        });
      }
    });
  }

  getAdapterTypes() {
    this.message = 'Getting Adapter Types...';
    this.observer.getAdapterTypes().then((result) => {
      this.observer.SYSTEM_TYPES_DATA = result;
      this.typesUpdate();
      this.message = null;
    }).catch(() => {
      this.message = null;
    });
  }

  addAdapterType() {
    const dialog = this.app.dialogue('AdapterType', 'add_circle',
      'Add Adapter Type', null, null, {
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const newAdapterType = {
          AdapterType: dialog.componentInstance.AdapterType.get('AdapterType').value,
          MaxInstances: dialog.componentInstance.AdapterType.get('MaxInstances').value
        } as AdapterType;
        this.observer.upsertAdapterType(newAdapterType).then(() => {
          this.observer.SYSTEM_TYPES_DATA.push(newAdapterType);
          this.typesUpdate();
        }).catch(() => {
        });
      }
    });
  }

  updateAdapterType(AdapterType: AdapterType) {
    this.observer.upsertAdapterType(AdapterType).then().catch();
  }

  deleteAdapterType(AdapterType: AdapterType) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Adapter Type "' + AdapterType.AdapterType + '" and all its configurations?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteAdapterType(AdapterType).then(() => {
          this.observer.SYSTEM_TYPES_DATA.forEach((item, i) => {
            if (item === AdapterType) {
              this.observer.SYSTEM_TYPES_DATA.splice(i, 1);
              this.typesUpdate();
            }
          });
        });
      }
    });
  }

  getAdapterConfiguration(Type: AdapterType) {
    this.observer.getAdapterConfiguration(Type.AdapterType).then(result => {
      Type.Configurations = result;
    });
  }

  createAdapterConfiguration(AdapterType: AdapterType) {
    const dialog = this.app.dialogue('AdapterConfiguration', 'add_circle',
      'Add Adapter Configuration', null, null, {
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const newConfiguration = {
          AdapterType: AdapterType.AdapterType,
          Name: dialog.componentInstance.AdapterConfiguration.get('Name').value,
          Description: dialog.componentInstance.AdapterConfiguration.get('Description').value,
          Exported: false,
          IsDefault: false,
        } as AdapterConfiguration;

        const Base = dialog.componentInstance.AdapterConfiguration.get('Base').value;
        switch (Base) {
          case 'CLONE': {
            newConfiguration['CloningConfigurationId'] = dialog.componentInstance.AdapterConfiguration.get('CloningConfigurationId').value;
            this.observer.cloneAdapterConfiguration(newConfiguration).then(result => {
              AdapterType.Configurations.push(result);
            });
            break;
          }
          case 'INHERITED': {
            newConfiguration['CloningConfigurationId'] = dialog.componentInstance.AdapterConfiguration.get('CloningConfigurationId').value;
            this.observer.cloneInheritedAdapterConfiguration(newConfiguration).then(result => {
              AdapterType.Configurations.push(result);
            });
            break;
          }
          case 'FRONT': {
            this.observer.createBaseFrontAdapterConfiguration(newConfiguration).then(result => {
              AdapterType.Configurations.push(result);
            });
            break;
          }
          case 'BACK': {
            this.observer.createBaseBackAdapterConfiguration(newConfiguration).then(result => {
              AdapterType.Configurations.push(result);
            });
            break;
          }
          default : {
            this.observer.createAdapterConfiguration(newConfiguration).then(result => {
              AdapterType.Configurations.push(result);
            });
            break;
          }
        }
      }
    });
  }

  setIsDefault(AdapterType: AdapterType, AdapterConfiguration: AdapterConfiguration) {
    this.observer.setDefaultConfiguration(AdapterConfiguration.ConfigurationId).then(configurations => {
      AdapterType.Configurations = configurations;
    });
  }

  setIsExported(AdapterType: AdapterType, AdapterConfiguration: AdapterConfiguration) {
    AdapterConfiguration.Exported = !AdapterConfiguration.Exported;
    this.observer.updateAdapterConfiguration(AdapterConfiguration).then(result => {
      const configurations = [...AdapterType.Configurations];
      const index = configurations.findIndex(x => x.ConfigurationId == result.ConfigurationId);
      configurations[index] = result;
      AdapterType.Configurations = configurations;
    });
  }

  updateAdapterConfiguration(AdapterConfiguration: AdapterConfiguration) {
    this.observer.updateAdapterConfiguration(AdapterConfiguration).then(result => {
      const configurationInfo = result;

    });
  }

  changeActivity(AdapterConfiguration: AdapterConfiguration) {
    const enabled = !!AdapterConfiguration.Enabled;
    this.observer.updateAdapterConfiguration(AdapterConfiguration).then().catch(() => {
      AdapterConfiguration.Enabled = enabled;
    });
  }

  deleteAdapterConfiguration(AdapterType: AdapterType, AdapterConfiguration: AdapterConfiguration) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Adapter Configuration "' + AdapterConfiguration.Name + '"?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteAdapterConfiguration(AdapterConfiguration.ConfigurationId).then(() => {
          AdapterType.Configurations.forEach((item, i) => {
            if (item.ConfigurationId === AdapterConfiguration.ConfigurationId) {
              AdapterType.Configurations.splice(i, 1);
            }
          });
        });
      }
    });
  }

  getConfiguration(AdapterConfiguration: AdapterConfiguration) {
    this.getBaseSections();
    this.observer.getConfigurationSection(AdapterConfiguration.ConfigurationId).then(result => {
      result.forEach(item => {
        item.JsonData = JSON.stringify(item.JsonData, null, 2);
        if (item.BuildRules) {
          item.BuildRules = JSON.stringify(item.BuildRules, null, 2);
        }
      });
      AdapterConfiguration.ConfigSections = result;
      AdapterConfiguration.SelectedSection = result[0];
      AdapterConfiguration.CompleteData = null;
    });
  }

  getBaseSections() {
    this.observer.getBaseSection().then(result => {
      result.forEach(item => {
        item.JsonData = JSON.stringify(item.JsonData, null, 2);
        if (item.BuildRules) {
          item.BuildRules = JSON.stringify(item.BuildRules, null, 2);
        }
      });
      this.BaseSections = result;
      this.BaseFilteredSections = this.BaseSections;
      this.SelectedSection = this.BaseFilteredSections[0];
    });
  }

  buildTable(Section: Section) {
    Section.BuildRules = JSON.stringify({
      Filters: [
        {
          FieldName: 'String',
          ComparisonOperator: 'String',
          Values: [
            'String'
          ]
        }
      ],
      Structure: {}
    }, null, 2);
    Section['TableSetting'] = true;
  }

  removeBuildTable(Section: Section) {
    Section.BuildRules = null;
    Section.BuildTable = null;
    Section['TableSetting'] = false;
  }

  createSection(AdapterConfiguration?: AdapterConfiguration) {
    const dialog = this.app.dialogue('Section', 'add_circle',
      'Add Section',
      null, null, {
        AdapterType: AdapterConfiguration ? AdapterConfiguration.AdapterType : 'Base',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.baseSection = this.BaseSections;
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const Inherited = dialog.componentInstance.Section.get('Inherited').value?.SectionId;
        let JsonData = {};
        this.BaseSections.forEach(item => {
          if (item.SectionId === Inherited) {
            JsonData = item.JsonData;
          }
        });
        const NewSection = {
          Name: dialog.componentInstance.Section.get('Name').value,
          DisplayName: dialog.componentInstance.Section.get('DisplayName').value ?
            dialog.componentInstance.Section.get('DisplayName').value : null,
          Inherited: Inherited ? Inherited : null,
          JsonData: JsonData,
        } as Section;
        if (AdapterConfiguration) {
          NewSection.ConfigurationId = AdapterConfiguration.ConfigurationId;
        }
        this.observer.createSection(NewSection).then(result => {
          result.JsonData = JSON.stringify(result.JsonData, null, 2);
          AdapterConfiguration ? AdapterConfiguration.ConfigSections.push(result) : this.BaseSections.push(result);
          AdapterConfiguration ? AdapterConfiguration.SelectedSection =
              AdapterConfiguration.ConfigSections[AdapterConfiguration.ConfigSections.length - 1] :
            this.SelectedSection = this.BaseSections[this.BaseSections.length - 1];
        });
      }
    });
  }

  saveSection(Section: Section) {
    const UpdateSection = {
      SectionId: Section.SectionId,
      Inherited: Section.Inherited,
      BuildTable: null,
      BuildRules: null,
      JsonData: null,
      Locked: Section.Locked,
      Name: Section.Name,
      DisplayName: Section.DisplayName,
      LastModifyTimeStamp: Section.ModifyTimeStamp
    } as Section;
    this.app.prettyJson(Section.JsonData).then(() => {
      UpdateSection.JsonData = JSON.parse(Section.JsonData);
      if (Section.BuildRules) {
        this.app.prettyJson(Section.BuildRules).then(() => {
          UpdateSection.BuildRules = JSON.parse(Section.BuildRules);
          if (!Section.BuildTable) {
            this.app.say('warn', 'Build Table can not be null', 30, null, null, 'OK');
          } else {
            UpdateSection.BuildTable = Section.BuildTable;
            this.updateSection(Section, UpdateSection);
          }
        }).catch(error => {
          this.app.say('warn', 'Build Rules ' + error.name + ': ' + error.message, 30, null, null, 'OK');
        });
      } else {
        this.updateSection(Section, UpdateSection);
      }
    }).catch(error => {
      this.app.say('warn', 'Json Data ' + error.name + ': ' + error.message, 30, null, null, 'OK');
    });
  }

  restoreSection(Section: Section) {
    const UpdateSection = {
      SectionId: Section.SectionId,
      Inherited: Section.Inherited,
      BuildTable: Section.BuildTable,
      BuildRules: Section.BuildRules ? JSON.parse(Section.BuildRules) : null,
      JsonData: null,
      Locked: Section.Locked,
      Name: Section.Name,
      DisplayName: Section.DisplayName,
      LastModifyTimeStamp: Section.ModifyTimeStamp
    } as Section;
    this.updateSection(Section, UpdateSection);
  }

  updateSection(Section: Section, UpdateSection: Section) {
    this.observer.updateSection(UpdateSection).then(result => {
      result.JsonData = JSON.stringify(result.JsonData, null, 2);
      if (result.BuildRules) {
        result.BuildRules = JSON.stringify(result.BuildRules, null, 2);
      }
      Object.assign(Section, result);
    });
  }

  // autoUpdateSection() {
  //   this.AutoUpdateSection = !this.AutoUpdateSection;
  //   this.app.setStorage('AutoUpdateSection', this.AutoUpdateSection);
  // }

  deleteSection(Section: Section, AdapterConfiguration?: AdapterConfiguration) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Section "' + Section.Name + '"?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteSection(Section.SectionId).then(() => {
          if (AdapterConfiguration) {
            AdapterConfiguration.ConfigSections.forEach((item, i) => {
              if (item.SectionId === Section.SectionId) {
                AdapterConfiguration.ConfigSections.splice(i, 1);
                AdapterConfiguration.SelectedSection = AdapterConfiguration.ConfigSections[0];
              }
            });
          } else {
            this.BaseSections.forEach((item, i) => {
              if (item.SectionId === Section.SectionId) {
                this.BaseSections.splice(i, 1);
                this.SelectedSection = this.BaseSections[0];
              }
            });
          }
        });
      }
    });
  }

  showCompleteConfiguration(AdapterConfiguration: AdapterConfiguration) {
    this.observer.getCompleteConfiguration(AdapterConfiguration.ConfigurationId).then(result => {
      AdapterConfiguration.CompleteData = JSON.stringify(result, null, 2);
      AdapterConfiguration.ConfigSections = null;
      AdapterConfiguration.SelectedSection = null;
    });
  }

  showCompleteSection(Section: Section, AdapterConfiguration?: AdapterConfiguration) {
    if (AdapterConfiguration) {
      AdapterConfiguration['Code'] = Section.JsonData;
    }
    this.observer.getLastModifySection(Section.SectionId).then(result => {
      Section['CompleteJsonData'] = JSON.stringify(result.JsonConfiguration, null, 2);
      Section['BuildSetting'] = false;
      Section['LastModifyData'] = result;
    });
  }

  acceptLAstModifyDate(Section: Section) {
    if (Section['LastModifyData']) {
      Section.JsonData = Section['CompleteJsonData'];
      Section.ModifyTimeStamp = Section['LastModifyData'].ModifyTimeStamp;
      Section.BuildTable = Section['LastModifyData'].BuildTable;
      if (Section['LastModifyData'].BuildRules) {
        Section.BuildRules = JSON.stringify(Section['LastModifyData'].BuildRules, null, 2);
      } else {
        Section.BuildRules = Section['LastModifyData'].BuildRules;
      }

      Section['CompleteJsonData'] = null;
      Section['LastModifyData'] = null;
      this.saveSection(Section);
    }
  }

  typesUpdate() {
    this.observer.SYSTEM_TYPES_DATA.sort((a, b) => {
      if (a.AdapterType < b.AdapterType) {
        return -1;
      }
      if (a.AdapterType > b.AdapterType) {
        return 1;
      }
    });
    this.typesDataSource = new MatTableDataSource<AdapterType>(this.observer.SYSTEM_TYPES_DATA);
    this.typesDataSource.paginator = this.typesPaginator;
  }

  exportConfigurations() {
    const dialog = this.app.dialogue('ExportProcesses', 'archive',
      'Export Configurations', null, null, {Names: [], NoDef: true});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        let LastModifyTimeStamp = dialog.componentInstance.ExportProcesses.get('LastModifyTimeStamp').value;
        if (LastModifyTimeStamp) {
          const timeZone = -LastModifyTimeStamp.getTimezoneOffset() / 60;
          LastModifyTimeStamp = new Date(LastModifyTimeStamp.getFullYear(), LastModifyTimeStamp.getMonth(), LastModifyTimeStamp.getDate(), timeZone).toJSON();
        }
        this.observer.ExportConfiguration(LastModifyTimeStamp);
      }
    });
  }

  uploadFile() {
    document.getElementById('upload-file').click();
  }

  importConfigurations(event) {
    this.observer.ImportConfiguration(event).then(() => {
      this.getAdapterTypes();
    });
  }

  getTables() {
    this.observer.getAllTables()
      .then(result => {
        this.Tables = result;
        this.onSelectTable(this.Tables[0]);
      })
      .catch();
  }

  onSelectTable(table: Table) {
    this.SelectedTable = table;
    this.tableDisplayedColumn = [];
    this.observer.getMetaTable(table.Name)
      .then(value => {
        this.SelectTableMeta = value;
        this.SelectTableMeta.forEach(item => {
          this.tableDisplayedColumn.push(item.FieldName ? item.FieldName : item.ColumnName);
        });
        this.tableDisplayedColumn.push('Action');
        this.getTableData(table);
      })
      .catch(() => {
      });
  }

  getTableData(table: Table) {
    this.observer.getDataTable(table.Name)
      .then(result => {
        this.tableDataSource = new MatTableDataSource<any>(result);
        this.tableDataSource.paginator = this.tableDataPaginator;
      })
      .catch(() => this.SelectTableMeta = null);
  }

  upsertData(data?: object) {
    const Form = this.getForm(data);
    const Fields = this.getFields();
    const dialog = this.app.dialogue('Templates', data ? 'edit_note' : 'add_circle',
      (data ? 'Edit Data in ' : 'Create Data in ') + this.SelectedTable.Name, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: data ? 'Save' : 'Create'
      });
    dialog.componentInstance.FormGroup = Form;
    dialog.componentInstance.FormFields = [Fields];
    console.log(this.SelectTableMeta);
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const tableData = dialog.componentInstance.FormGroup.value;
        this.SelectTableMeta.forEach(item => {
          if (item.FieldType.toLowerCase() === 'object') {
            tableData[item.FieldName] = JSON.parse(tableData[item.FieldName]);
          }
          if (item.IsPrimaryKey && data) {
            tableData[item.FieldName] = data[item.FieldName];
          }
        });
        this.observer.upsertTableData(this.SelectedTable.Name, [tableData]).then(() => {
          if (data) {
            Object.assign(data, tableData);
          } else {
            this.getTableData(this.SelectedTable);
          }
        });
      }
    });
  }

  deleteData(data) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Data from Table ${this.SelectedTable.Name} ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.observer.deleteTableData(this.SelectedTable.Name, [data])
          .then(() => {
            this.getTableData(this.SelectedTable);
          })
          .catch();
      }
    });
  }

  toJson = (value: any): string => JSON.stringify(value, null, 2);

  getForm = (data = {}): FormGroup => (this.app.formBuilder.group({
    ...this.SelectTableMeta.reduce((obj, property) => ({
      ...obj,
      [property.FieldName ? property.FieldName : property.ColumnName]: [property.FieldType.toLowerCase() === 'object' ?
        JSON.stringify(data[property.FieldName ? property.FieldName : property.ColumnName], null, 2) :
        ({
          value: data[property.FieldName ? property.FieldName : property.ColumnName],
          disabled: property.IsPrimaryKey && data[property.FieldName ? property.FieldName : property.ColumnName]
        } ?? null), property.IsPrimaryKey ?
        Validators.required : null]
    }), {})
  }));

  getFields = (): Filed[] => ([
    ...this.SelectTableMeta.reduce((obj, property) => ([
      ...obj, ...[{
        type: property.FieldType.toLowerCase() === 'boolean' ? 'select' : (
          property.FieldType.toLowerCase() === 'object' ? 'monaco' : property.FieldType.toLowerCase()),
        label: property.FieldName ? property.FieldName : property.ColumnName ?? null,
        control: property.FieldName ? property.FieldName : property.ColumnName ?? null,
        options: property.FieldType.toLowerCase() === 'boolean' ? [true, false] : null
      }]
    ]), [])
  ]);

  applyFilter(type: string, event: Event) {
    switch (type) {
      case 'services' : {
        const filterValue = (event.target as HTMLInputElement).value;
        this.servicesDataSource.filter = filterValue.trim().toLowerCase();
        if (this.servicesDataSource.paginator) {
          this.servicesDataSource.paginator.firstPage();
        }
        break;
      }
      case 'types' : {
        const filterValue = (event.target as HTMLInputElement).value;
        this.typesDataSource.filter = filterValue.trim().toLowerCase();
        if (this.typesDataSource.paginator) {
          this.typesDataSource.paginator.firstPage();
        }
        break;
      }
      case 'sections' : {
        const filterValue = (event.target as HTMLInputElement).value;
        this.BaseFilteredSections = this.BaseSections.filter(value => value.SectionId.toLowerCase().includes(filterValue.trim().toLowerCase()));
        break;
      }
      case 'table' : {
        const filterValue = (event.target as HTMLInputElement).value;
        this.tableDataSource.filter = filterValue.trim().toLowerCase();
        if (this.tableDataSource.paginator) {
          this.tableDataSource.paginator.firstPage();
        }
        break;
      }
    }

  }
}
