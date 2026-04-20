import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {ProviderType, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-providers',
  templateUrl: './providers.component.html',
  styleUrls: ['./providers.component.scss']
})
export class ProvidersComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Id', 'Logo', 'Name', 'Gate', 'Description', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.PROVIDER_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService, private admin: AdminAreaService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'providers';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/providers');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getProviders();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getProviders() {
    this.message = 'Getting Providers...';
    this.references.getProviders()
      .then(resolve => {
        resolve.forEach(item => {
          if (!item.AdditionalData) {
            item.AdditionalData = {
              Available: {
                Payouts: [],
                Acquiring: []
              },
              Documentation: ''
            };
          }
          item.Context = JSON.stringify({
            ...item.AdditionalData, ...{
              TargetJurisdictions: item.TargetJurisdictions,
              TargetIndustries: item.TargetIndustries,
              ProhibitedJurisdictions: item.ProhibitedJurisdictions,
              ProhibitedIndustries: item.ProhibitedIndustries,
              AcquiringMps: item.AcquiringSystems,
              PayoutMps: item.PayoutSystems,
              AcquiringRatio: item.AcquiringRatio,
              PayoutRatio: item.PayoutRatio,
            }
          }, null, 2);
        });
        this.references.PROVIDER_DATA = resolve;
        this.dataSource = new MatTableDataSource<Type>(this.references.PROVIDER_DATA);
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        this.message = null;
      })
      .catch(() => {
        this.message = 'Error';
      });
  }

  updateProvider(Provider: ProviderType) {
    this.references.getProviderRelatedData().then(RelatedData => {
      const dialog = this.app.dialogue('Gate', 'edit_note',
        'Edit Provider ' + Provider.Name, null, null, {
          width: '60%',
          edit: true,
          Submit: 'Save'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.GateTypes = RelatedData.GateTypes;
        dialog.componentInstance.Currencies = RelatedData.Currencies;
        dialog.componentInstance.PaymentMethods = RelatedData.PaymentMethodTypes;
        dialog.componentInstance.ProviderForm.get('Name').setValue(Provider.Name);
        dialog.componentInstance.ProviderForm.get('Gate').setValue(Provider.Gate);
        dialog.componentInstance.ProviderForm.get('Coverage').setValue(Provider.Coverage);
        dialog.componentInstance.ProviderForm.get('PaymentMethods').setValue(Provider.PaymentMethods);
        dialog.componentInstance.ProviderForm.get('ProcessingCurrency').setValue(Provider.ProcessingCurrency);
        dialog.componentInstance.ProviderForm.get('Settlement').setValue(Provider.Settlement);
        dialog.componentInstance.ProviderForm.get('AdditionalFeatures').setValue(Provider.AdditionalFeatures);
        dialog.componentInstance.ProviderForm.get('Description').setValue(Provider.Description);
        dialog.componentInstance.ProviderForm.get('Settlements').setValue(Provider.Settlements);
        dialog.componentInstance.ProviderForm.get('Documentation').setValue(Provider.AdditionalData ? Provider.AdditionalData.Documentation : '');
        dialog.componentInstance.ProviderForm.get('AcquiringSystems').setValue(Provider.AcquiringSystems);
        dialog.componentInstance.ProviderForm.get('PayoutSystems').setValue(Provider.PayoutSystems);
        dialog.componentInstance.ProviderForm.get('TargetJurisdictions').setValue(Provider.TargetJurisdictions);
        dialog.componentInstance.ProviderForm.get('TargetIndustries').setValue(Provider.TargetIndustries);
        dialog.componentInstance.ProviderForm.get('ProhibitedJurisdictions').setValue(Provider.ProhibitedJurisdictions);
        dialog.componentInstance.ProviderForm.get('ProhibitedIndustries').setValue(Provider.ProhibitedIndustries);
        dialog.componentInstance.ProviderForm.get('File').setValue(Provider.File?.FileLink);
        dialog.componentInstance.ProviderPayouts = Provider.AdditionalData.Available.Payouts;
        dialog.componentInstance.ProviderAcquiring = Provider.AdditionalData.Available.Acquiring;
      });
      dialog.afterClosed().subscribe(() => {
        const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
        if (dialog.componentInstance.Submit) {
          const ProviderForm = dialog.componentInstance.ProviderForm;
          const ProviderPayouts = dialog.componentInstance.ProviderPayouts;
          const ProviderAcquiring = dialog.componentInstance.ProviderAcquiring;
          const File = dialog.componentInstance.file;
          if (files.length > 0) {
            this.admin.registerUploadFile(files[0].name).then(storeId => {
              this.admin.sendFile(storeId, files).then(() => {
                const updateGate = {
                  Id: Provider.Id,
                  ...ProviderForm.value,
                  File: {
                    StoreId: storeId,
                    FileName: files[0].name
                  },
                  AdditionalData: {
                    Available: {
                      Payouts: [],
                      Acquiring: []
                    },
                    Documentation: null
                  }
                } as ProviderType;
                updateGate.AdditionalData.Documentation = ProviderForm.get('Documentation').value;
                updateGate.AdditionalData.Available.Payouts = ProviderPayouts;
                updateGate.AdditionalData.Available.Acquiring = ProviderAcquiring;
                this.updateReference(updateGate);
              }).catch(error => {
                this.app.say('warn', 'Error: ' + error.message,
                  100, null, null, 'OK');
              });
            });
          } else {
            const updateGate = {
              Id: Provider.Id,
              ...ProviderForm.value,
              AdditionalData: {
                Available: {
                  Payouts: [],
                  Acquiring: []
                },
                Documentation: null
              }
            } as ProviderType;
            updateGate.AdditionalData.Documentation = ProviderForm.get('Documentation').value;
            updateGate.AdditionalData.Available.Payouts = ProviderPayouts;
            updateGate.AdditionalData.Available.Acquiring = ProviderAcquiring;
            if (!File) {
              updateGate.File = null;
            }
            this.updateReference(updateGate);
          }
        }
      });
    });
  }

  createProvider() {
    this.references.getProviderRelatedData().then(RelatedData => {
      const dialog = this.app.dialogue('Gate', 'add_circle',
        'Create Provider', null, null, {
          width: '60%',
          edit: true,
          Submit: 'Create'
        });
      dialog.componentInstance.GateTypes = RelatedData.GateTypes;
      dialog.componentInstance.Currencies = RelatedData.Currencies;
      dialog.componentInstance.PaymentMethods = RelatedData.PaymentMethodTypes;
      dialog.afterClosed().subscribe(() => {
        const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
        if (dialog.componentInstance.Submit) {
          const ProviderForm = dialog.componentInstance.ProviderForm;
          const ProviderPayouts = dialog.componentInstance.ProviderPayouts;
          const ProviderAcquiring = dialog.componentInstance.ProviderAcquiring;
          if (files.length > 0) {
            this.admin.registerUploadFile(files[0].name).then(storeId => {
              this.admin.sendFile(storeId, files).then(() => {
                const newProvider = {
                  ...ProviderForm.value,
                  File: {
                    StoreId: storeId,
                    FileName: files[0].name
                  },
                  AdditionalData: {
                    Available: {
                      Payouts: [],
                      Acquiring: []
                    },
                    Documentation: null
                  }
                };
                newProvider.AdditionalData.Documentation = ProviderForm.get('Documentation').value;
                newProvider.AdditionalData.Available.Payouts = ProviderPayouts;
                newProvider.AdditionalData.Available.Acquiring = ProviderAcquiring;
                this.references.addProvider(newProvider).then(() => {
                  this.getProviders();
                });
              }).catch(error => {
                this.app.say('warn', 'Error: ' + error.message,
                  100, null, null, 'OK');
              });
            });
          } else {
            const newProvider = {
              ...ProviderForm.value,
              AdditionalData: {
                Available: {
                  Payouts: [],
                  Acquiring: []
                },
                Documentation: null
              }
            };
            newProvider.AdditionalData.Documentation = ProviderForm.get('Documentation').value;
            newProvider.AdditionalData.Available.Payouts = ProviderPayouts;
            newProvider.AdditionalData.Available.Acquiring = ProviderAcquiring;
            this.references.addProvider(newProvider).then(() => {
              this.getProviders();
            });
          }
        }
      });
    });
  }

  updateReference(updateGate: ProviderType) {
    this.references.updateProvider(updateGate).then(result => {
      if (!result.AdditionalData) {
        result.AdditionalData = {
          Available: {
            Payouts: [],
            Acquiring: []
          },
          Documentation: ''
        };
      }
      result.Context = JSON.stringify({
        ...result.AdditionalData, ...{
          TargetJurisdictions: result.TargetJurisdictions,
          TargetIndustries: result.TargetIndustries,
          ProhibitedJurisdictions: result.ProhibitedJurisdictions,
          ProhibitedIndustries: result.ProhibitedIndustries,
          AcquiringMps: result.AcquiringSystems,
          PayoutMps: result.PayoutSystems,
          AcquiringRatio: result.AcquiringRatio,
          PayoutRatio: result.PayoutRatio,
        }
      }, null, 2);
      this.references.PROVIDER_DATA.forEach(item => {
        if (item.Id === result.Id) {
          Object.assign(item, result);
        }
      });
      this.dataSource = new MatTableDataSource<Type>(this.references.PROVIDER_DATA);
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}
