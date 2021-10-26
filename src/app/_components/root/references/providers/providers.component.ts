import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {GateType, ReferencesService, Type} from '../../../../_services/references/references.service';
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
  displayedColumns: string[] = ['Id', 'Logo', 'Name', 'FullName', 'Description', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.PROVIDER_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService, private admin: AdminAreaService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'providers';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/providers');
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
    this.references.getProviders().then(resolve => {
      resolve.forEach(item => {
        // if (item.Logo) {
        //   item.Files.forEach(file => {
        //     if (item.Logo === file.StoreId) {
        //       item.Logo = file.FileLink;
        //     }
        //   });
        // }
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
    }).catch(reject => {
      this.message = 'Error';
      if (reject) {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      }
    });
  }

  updateProvider(gate: GateType) {
    const dialog = this.app.dialogue('Gate', 'border_color',
      'Edit ' + gate.Name, null, null, {
        width: '60%',
        edit: true,
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.GateType.get('FullName').setValue(gate.FullName);
      dialog.componentInstance.GateType.get('Description').setValue(gate.Description);
      dialog.componentInstance.GateType.get('Documentation').setValue(gate.AdditionalData ? gate.AdditionalData.Documentation : '');
      dialog.componentInstance.GateType.get('AcquiringSystems').setValue(gate.AcquiringSystems);
      dialog.componentInstance.GateType.get('PayoutSystems').setValue(gate.PayoutSystems);
      dialog.componentInstance.GateType.get('TargetJurisdictions').setValue(gate.TargetJurisdictions);
      dialog.componentInstance.GateType.get('TargetIndustries').setValue(gate.TargetIndustries);
      dialog.componentInstance.GateType.get('ProhibitedJurisdictions').setValue(gate.ProhibitedJurisdictions);
      dialog.componentInstance.GateType.get('ProhibitedIndustries').setValue(gate.ProhibitedIndustries);
      dialog.componentInstance.GateType.get('AcquiringRatio').setValue(gate.AcquiringRatio);
      dialog.componentInstance.GateType.get('PayoutRatio').setValue(gate.PayoutRatio);
      dialog.componentInstance.ProviderPayouts = gate.AdditionalData.Available.Payouts;
      dialog.componentInstance.ProviderAcquiring = gate.AdditionalData.Available.Acquiring;
      dialog.componentInstance.file = gate.Logo;
      gate.Files.forEach(file => {
        if (gate.Logo === file.StoreId) {
          dialog.componentInstance.file = file.FileLink;
        }
      });
    });
    dialog.afterClosed().subscribe(() => {
      const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
      if (dialog.componentInstance.Submit) {
        const GateType = dialog.componentInstance.GateType;
        const ProviderPayouts = dialog.componentInstance.ProviderPayouts;
        const ProviderAcquiring = dialog.componentInstance.ProviderAcquiring;
        const File = dialog.componentInstance.file;
        if (files.length > 0) {
          this.admin.registerUploadFile(files[0].name).then(fileId => {
            this.admin.sendFile(fileId, files).then(() => {
              const file = {
                StoreId: fileId,
                FileName: files[0].name,
                FileType: files[0].name.slice(files[0].name.lastIndexOf('.') + 1),
                Description: 'Gate logo'
              };
              const updateGate = {
                Id: gate.Id,
                Name: gate.Name,
                FullName: GateType.get('FullName').value,
                Description: GateType.get('Description').value,
                AcquiringSystems: GateType.get('AcquiringSystems').value,
                PayoutSystems: GateType.get('PayoutSystems').value,

                TargetJurisdictions: GateType.get('TargetJurisdictions').value,
                TargetIndustries: GateType.get('TargetIndustries').value,
                ProhibitedJurisdictions: GateType.get('ProhibitedJurisdictions').value,
                ProhibitedIndustries: GateType.get('ProhibitedIndustries').value,

                AcquiringRatio: GateType.get('AcquiringRatio').value,
                PayoutRatio: GateType.get('PayoutRatio').value,
                File: file,

                AdditionalData: {
                  Available: {
                    Payouts: [],
                    Acquiring: []
                  },
                  Documentation: ''
                }
              } as GateType;
              updateGate.AdditionalData.Documentation = GateType.get('Documentation').value;
              updateGate.AdditionalData.Available.Payouts = ProviderPayouts;
              updateGate.AdditionalData.Available.Acquiring = ProviderAcquiring;
              this.updateReference(gate, updateGate);
            }).catch(error => {
              this.app.say('warn', 'Error: ' + error.message,
                100, null, null, 'OK');
            });
          });
        } else {
          const updateGate = {
            Id: gate.Id,
            Name: gate.Name,
            FullName: GateType.get('FullName').value,
            Description: GateType.get('Description').value,
            AcquiringSystems: GateType.get('AcquiringSystems').value,
            PayoutSystems: GateType.get('PayoutSystems').value,

            TargetJurisdictions: GateType.get('TargetJurisdictions').value,
            TargetIndustries: GateType.get('TargetIndustries').value,
            ProhibitedJurisdictions: GateType.get('ProhibitedJurisdictions').value,
            ProhibitedIndustries: GateType.get('ProhibitedIndustries').value,

            AcquiringRatio: GateType.get('AcquiringRatio').value,
            PayoutRatio: GateType.get('PayoutRatio').value,

            AdditionalData: {
              Available: {
                Payouts: [],
                Acquiring: []
              },
              Documentation: ''
            }
          } as GateType;
          updateGate.AdditionalData.Documentation = GateType.get('Documentation').value;
          updateGate.AdditionalData.Available.Payouts = ProviderPayouts;
          updateGate.AdditionalData.Available.Acquiring = ProviderAcquiring;
          if (!File) {
            updateGate.File = null;
            updateGate.Logo = null;
          } else {
            gate.Files.forEach(file => {
              if (gate.Logo === file.FileLink) {
                updateGate.File = file;
                updateGate.Logo = file.StoreId;
              }
            });
          }
          this.updateReference(gate, updateGate);
        }
      }
    });
  }

  createProvider() {
    const dialog = this.app.dialogue('Gate', 'add_circle',
      'Create Provider', null, null, {
        width: '60%',
        edit: true,
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
      if (dialog.componentInstance.Submit) {
        const GateType = dialog.componentInstance.GateType;
        const ProviderPayouts = dialog.componentInstance.ProviderPayouts;
        const ProviderAcquiring = dialog.componentInstance.ProviderAcquiring;
        if (files.length > 0) {
          this.admin.registerUploadFile(files[0].name).then(fileId => {
            this.admin.sendFile(fileId, files).then(() => {
              // const file = {
              //   StoreId: fileId,
              //   FileName: files[0].name,
              //   FileType: files[0].name.slice(files[0].name.lastIndexOf('.') + 1),
              //   Description: 'Gate logo'
              // };
              const newProvider = {
                Name: GateType.get('FullName').value,
                FullName: GateType.get('FullName').value,
                Description: GateType.get('Description').value,
                AcquiringSystems: GateType.get('AcquiringSystems').value,
                PayoutSystems: GateType.get('PayoutSystems').value,

                TargetJurisdictions: GateType.get('TargetJurisdictions').value,
                TargetIndustries: GateType.get('TargetIndustries').value,
                ProhibitedJurisdictions: GateType.get('ProhibitedJurisdictions').value,
                ProhibitedIndustries: GateType.get('ProhibitedIndustries').value,

                AcquiringRatio: GateType.get('AcquiringRatio').value,
                PayoutRatio: GateType.get('PayoutRatio').value,
                Logo: fileId,

                AdditionalData: {
                  Available: {
                    Payouts: [],
                    Acquiring: []
                  },
                  Documentation: ''
                }
              }
              newProvider.AdditionalData.Documentation = GateType.get('Documentation').value;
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
            Name: GateType.get('FullName').value,
            FullName: GateType.get('FullName').value,
            Description: GateType.get('Description').value,
            AcquiringSystems: GateType.get('AcquiringSystems').value,
            PayoutSystems: GateType.get('PayoutSystems').value,

            TargetJurisdictions: GateType.get('TargetJurisdictions').value,
            TargetIndustries: GateType.get('TargetIndustries').value,
            ProhibitedJurisdictions: GateType.get('ProhibitedJurisdictions').value,
            ProhibitedIndustries: GateType.get('ProhibitedIndustries').value,

            AcquiringRatio: Number(GateType.get('AcquiringRatio').value),
            PayoutRatio: Number(GateType.get('PayoutRatio').value),

            AdditionalData: {
              Available: {
                Payouts: [],
                Acquiring: []
              },
              Documentation: ''
            }
          };
          newProvider.AdditionalData.Documentation = GateType.get('Documentation').value;
          newProvider.AdditionalData.Available.Payouts = ProviderPayouts;
          newProvider.AdditionalData.Available.Acquiring = ProviderAcquiring;
          this.references.addProvider(newProvider).then(() => {
            this.getProviders();
          });
        }
      }
    });
  }

  updateReference(gate: GateType, updateGate: GateType) {
    this.references.updateProvider(updateGate).then(result => {
      if (result.Logo) {
        result.Files.forEach(file => {
          if (result.Logo === file.StoreId) {
            result.Logo = file.FileLink;
          }
        });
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
      Object.assign(gate, result);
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
