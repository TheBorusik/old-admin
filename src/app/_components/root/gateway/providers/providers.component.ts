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

  updateProvider(gate: ProviderType) {
    const dialog = this.app.dialogue('Gate', 'edit_note',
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
              const updateGate = {
                Id: gate.Id,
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
                Logo: '/files/' + fileId,

                AdditionalData: {
                  Available: {
                    Payouts: [],
                    Acquiring: []
                  },
                  Documentation: ''
                }
              } as ProviderType;
              updateGate.AdditionalData.Documentation = GateType.get('Documentation').value;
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
            Id: gate.Id,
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
          } as ProviderType;
          updateGate.AdditionalData.Documentation = GateType.get('Documentation').value;
          updateGate.AdditionalData.Available.Payouts = ProviderPayouts;
          updateGate.AdditionalData.Available.Acquiring = ProviderAcquiring;
          if (!File) {
            updateGate.Logo = null;
          }
          this.updateReference(updateGate);
        }
      }
    });
  }

  createProvider() {
    this.references.getProviderRelatedData().then(RelatedData => {
      // const dialog = this.app.dialogue('Templates', 'add_circle',
      //   'Create new Provider', null, null, {
      //     width: '40%',
      //     Theme: 'accent',
      //     Submit: 'Create'
      //   });
      // dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      //   Name: ['', Validators.required],
      //   Gate: ['', Validators.required],
      //   Description: ['', Validators.required],
      //   Documentation: [''],
      //   AcquiringSystems: [''],
      //   PayoutSystems: [''],
      //   TargetJurisdictions: [''],
      //   TargetIndustries: [''],
      //   ProhibitedJurisdictions: [''],
      //   ProhibitedIndustries: [''],
      //   AcquiringRatio: [''],
      //   PayoutRatio: [''],
      //   Logo: [''],
      // });
      // // ProviderPayouts: [{
      // //   Id: number;
      // //   PaymentSystem: string;
      // //   Currencies: string;
      // //   SuccessRatio: number;
      // //   Fee: string;
      // // }?] = [];
      // // ProviderAcquiring: [{
      // //   Id: number;
      // //   PaymentSystem: string;
      // //   Currencies: string;
      // //   SuccessRatio: number;
      // //   Fee: string;
      // // }?] = [];
      // // dialog.componentInstance.FormFields = [
      // //   [
      // //     {
      // //       type: 'input',
      // //       label: 'Name',
      // //       control: 'Name'
      // //     },
      // //     {
      // //       type: 'input',
      // //       label: 'Description',
      // //       control: 'Description'
      // //     }
      // //   ],
      // //   [
      // //     {
      // //       type: 'file',
      // //       label: 'Logo',
      // //       control: 'Logo',
      // //       accept: 'image/*'
      // //     }
      // //   ],
      // //   [
      // //     {
      // //       type: 'monaco',
      // //       label: 'Attributes:',
      // //       control: 'Attributes'
      // //     }
      // //   ]
      // // ];
      // // if (files) {
      // //   dialog.componentInstance.files = files;
      // //   const file = files[0];
      // //   const reader = new FileReader();
      // //   reader.readAsDataURL(file);
      // //   reader.onload = () => {
      // //     dialog.componentInstance.file = this.sanitizer.bypassSecurityTrustUrl(reader.result.toString());
      // //   };
      // // }
      // // dialog.afterClosed()
      // //   .subscribe(() => {
      // //     const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
      // //     if (dialog.componentInstance.Submit) {
      // //       const newPaymentMethod = {
      // //         ...dialog.componentInstance.FormGroup.value
      // //       };
      // //       newPaymentMethod.Attributes = JSON.parse(newPaymentMethod.Attributes);
      // //       if (files.length > 0) {
      // //         this.admin.registerUploadFile(files[0].name)
      // //           .then(fileId => {
      // //             this.admin.sendFile(fileId, files)
      // //               .then(() => {
      // //                 newPaymentMethod.Logo = '/files/' + fileId;
      // //                 this.references.addPaymentMethodTypes(newPaymentMethod)
      // //                   .then(() => {
      // //                     this.getPaymentMethodType();
      // //                   })
      // //                   .catch(() => {
      // //                     this.addPaymentMethodType(newPaymentMethod, files);
      // //                   });
      // //               })
      // //               .catch(() => {
      // //                 this.app.say('warn', 'Error: Logo not attached',
      // //                   100, null, null, 'OK');
      // //                 newPaymentMethod.Logo = '/files/null';
      // //                 this.references.addPaymentMethodTypes(newPaymentMethod)
      // //                   .then(() => {
      // //                     this.getPaymentMethodType();
      // //                   })
      // //                   .catch(() => {
      // //                     this.addPaymentMethodType(newPaymentMethod, files);
      // //                   });
      // //               });
      // //           });
      // //       } else {
      // //         newPaymentMethod.Logo = '/files/null';
      // //         this.references.addPaymentMethodTypes(newPaymentMethod)
      // //           .then(() => {
      // //             this.getPaymentMethodType();
      // //           })
      // //           .catch(() => {
      // //             this.addPaymentMethodType(newPaymentMethod, files);
      // //           });
      // //       }
      // //     }
      // //   });
      const dialog = this.app.dialogue('Gate', 'add_circle',
        'Create Provider', null, null, {
          width: '60%',
          edit: true,
          Submit: 'Create'
        });
      dialog.componentInstance.GateTypes = RelatedData.GateTypes;
      dialog.afterClosed().subscribe(() => {
        const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
        if (dialog.componentInstance.Submit) {
          const ProviderForm = dialog.componentInstance.ProviderForm;
          const ProviderPayouts = dialog.componentInstance.ProviderPayouts;
          const ProviderAcquiring = dialog.componentInstance.ProviderAcquiring;
          if (files.length > 0) {
            this.admin.registerUploadFile(files[0].name).then(fileId => {
              this.admin.sendFile(fileId, files).then(() => {
                const newProvider = {
                  ...ProviderForm.value,
                  Logo: '/files/' + fileId,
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
