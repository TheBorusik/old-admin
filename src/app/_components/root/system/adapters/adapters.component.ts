import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AdapterConfiguration, AdapterHealth, AdapterType, ObserverService, Section} from '../../../../_services/observer/observer.service';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';
import {MatPaginator} from '@angular/material/paginator';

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

  @ViewChild('servicesPaginator', {static: false}) servicesPaginator: MatPaginator;
  @ViewChild('typesPaginator', {static: false}) typesPaginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: false
  };

  message: string;

  constructor(public app: AppService, public observer: ObserverService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'adapters';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/adapters');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAdapterHealth();
        this.servicesDataSource.paginator = this.servicesPaginator;
        this.servicesDataSource.sort = this.sort;
        // this.dataSource.sort.sort({id: 'LastStateUpdateTime', start: 'asc', disableClear: false});
        // setTimeout(() => {
        //   const sort = document.getElementsByClassName('mat-sort-header-sorted')[0] as HTMLElement;
        //   sort.click();
        // }, 100);
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(Type: string) {
    switch (Type) {
      case 'configuration': {
        this.getAdapterTypes();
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
      this.servicesDataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
      this.servicesDataSource.paginator = this.servicesPaginator;
      this.servicesDataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject.Error.Message, 100, null, null, 'OK');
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
                this.servicesDataSource = new MatTableDataSource<AdapterHealth>(this.observer.SYSTEM_SERVICES_DATA);
                this.servicesDataSource.sort = this.sort;
              }
            });
          }
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, undefined, undefined, 'OK');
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
        });
      }
    });
  }

  updateAdapterType(AdapterType: AdapterType) {
    const UpdateType = {
      AdapterType: AdapterType.AdapterType,
      MaxInstances: AdapterType.MaxInstances.toString()
    };
    this.observer.upsertAdapterType(UpdateType).then(() => {
    });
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
      // result.forEach(item => {
      //   if (!item.Condition) {
      //     item.Condition = {
      //       Host: '',
      //       IsContainerised: false
      //     };
      //   }
      // });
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
          Condition: null
        } as AdapterConfiguration;
        if (dialog.componentInstance.AdapterTypeCondition) {
          newConfiguration.Condition = {
            Host: dialog.componentInstance.AdapterConfiguration.get('Host').value,
            IsContainerised: dialog.componentInstance.AdapterConfiguration.get('IsContainerised').value,
          };
        }
        const Base = dialog.componentInstance.AdapterConfiguration.get('Base').value;
        switch (Base) {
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

  updateAdapterConfiguration(AdapterConfiguration: AdapterConfiguration) {
    this.observer.updateAdapterConfiguration(AdapterConfiguration).then();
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
    // this.Configuration = AdapterConfiguration;
    this.observer.getConfigurationSection(AdapterConfiguration.ConfigurationId).then(result => {
      AdapterConfiguration['ConfigSections'] = result;
    });
  }

  setCondition(AdapterConfiguration: AdapterConfiguration) {
    if (AdapterConfiguration.Condition) {
      AdapterConfiguration.Condition = null;
    } else {
      AdapterConfiguration.Condition = {
        Host: '',
        IsContainerised: false
      };
    }
    this.updateAdapterConfiguration(AdapterConfiguration);
  }

  selectSection(AdapterConfiguration: AdapterConfiguration, Section: Section) {
    AdapterConfiguration['SelectedSection'] = Section;
    AdapterConfiguration['Code'] = JSON.stringify(Section.JsonData, null, 2);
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
    }

  }

}
