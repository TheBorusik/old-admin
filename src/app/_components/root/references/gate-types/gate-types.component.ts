import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {GateType, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-gate-types',
  templateUrl: './gate-types.component.html',
  styleUrls: ['./gate-types.component.scss']
})
export class GateTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Id', 'Logo', 'Name', 'FullName', 'Description', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.GATE_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService, private admin: AdminAreaService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'gate-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/gate-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getGateType();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getGateType() {
    this.message = 'Getting Gate Type...';
    this.references.getGateType().then(resolve => {
      resolve.forEach(item => {
        if (item.Logo) {
          item.Files.forEach(file => {
            if (item.Logo === file.StoreId) {
              item.Logo = file.FileLink;
            }
          });
        }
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
      this.references.GATE_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<Type>(this.references.GATE_TYPE_DATA);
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

  updateGateType(Gate: GateType) {
    const dialog = this.app.dialogue('Gate', 'border_color',
      'Edit ' + Gate.Name, null, null, {
        width: '60%',
        edit: true,
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.GateType.get('FullName').setValue(Gate.FullName);
      dialog.componentInstance.GateType.get('Description').setValue(Gate.Description);
      dialog.componentInstance.GateType.get('Documentation').setValue(Gate.AdditionalData ? Gate.AdditionalData.Documentation : '');
      dialog.componentInstance.GateType.get('AcquiringSystems').setValue(Gate.AcquiringSystems);
      dialog.componentInstance.GateType.get('PayoutSystems').setValue(Gate.PayoutSystems);
      dialog.componentInstance.GateType.get('TargetJurisdictions').setValue(Gate.TargetJurisdictions);
      dialog.componentInstance.GateType.get('TargetIndustries').setValue(Gate.TargetIndustries);
      dialog.componentInstance.GateType.get('ProhibitedJurisdictions').setValue(Gate.ProhibitedJurisdictions);
      dialog.componentInstance.GateType.get('ProhibitedIndustries').setValue(Gate.ProhibitedIndustries);
      dialog.componentInstance.GateType.get('AcquiringRatio').setValue(Gate.AcquiringRatio);
      dialog.componentInstance.GateType.get('PayoutRatio').setValue(Gate.PayoutRatio);
      dialog.componentInstance.ProviderPayouts = Gate.AdditionalData.Available.Payouts;
      dialog.componentInstance.ProviderAcquiring = Gate.AdditionalData.Available.Acquiring;
      dialog.componentInstance.file = Gate.Logo;
      Gate.Files.forEach(file => {
        if (Gate.Logo === file.StoreId) {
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
                Id: Gate.Id,
                Name: Gate.Name,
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
              this.references.updateGateType(updateGate).then(result => {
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
                Object.assign(Gate, result);
              });
            }).catch(error => {
              this.app.say('warn', 'Error: ' + error.message,
                100, null, null, 'OK');
            });
          });
        } else {
          const updateGate = {
            Id: Gate.Id,
            Name: Gate.Name,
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
            Gate.Files.forEach(file => {
              if (Gate.Logo === file.FileLink) {
                updateGate.File = file;
                updateGate.Logo = file.StoreId;
              }
            });
          }
          this.references.updateGateType(updateGate).then(result => {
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
            Object.assign(Gate, result);
          });
        }
      }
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
