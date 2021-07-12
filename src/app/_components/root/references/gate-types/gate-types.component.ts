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
  displayedColumns: string[] = ['Id', 'Name', 'Logo', 'FullName', 'Description', 'AcquiringSystems', 'PayoutSystems', 'TargetTerms', 'ProhibitedTerms', 'AcquiringRatio', 'PayoutRatio', 'Action'];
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
        // item.Logo = item.Logo ? this.sanitizer.bypassSecurityTrustUrl(item.Logo) : null;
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
      dialog.componentInstance.GateType.get('AcquiringSystems').setValue(Gate.AcquiringSystems);
      dialog.componentInstance.GateType.get('PayoutSystems').setValue(Gate.PayoutSystems);
      dialog.componentInstance.GateType.get('TargetTerms').setValue(Gate.TargetTerms);
      dialog.componentInstance.GateType.get('ProhibitedTerms').setValue(Gate.ProhibitedTerms);
      dialog.componentInstance.GateType.get('AcquiringRatio').setValue(Gate.AcquiringRatio);
      dialog.componentInstance.GateType.get('PayoutRatio').setValue(Gate.PayoutRatio);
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
        const File = dialog.componentInstance.file;
        if (files.length > 0) {
          this.admin.registerUploadFile(files[0].name).then(fileId => {
            console.log(fileId);
            this.admin.sendFile(fileId, files).then(() => {
              console.log('File Send');
              const file = {
                StoreId: fileId,
                FileName: files[0].name,
                FileType: files[0].name.slice(files[0].name.lastIndexOf('.') + 1),
                Description: 'Gate logo'
              };
              const updateGate = {
                Id: Gate.Id,
                FullName: GateType.get('FullName').value,
                Description: GateType.get('Description').value,
                AcquiringSystems: GateType.get('AcquiringSystems').value,
                PayoutSystems: GateType.get('PayoutSystems').value,
                TargetTerms: GateType.get('TargetTerms').value,
                ProhibitedTerms: GateType.get('ProhibitedTerms').value,
                AcquiringRatio: GateType.get('AcquiringRatio').value,
                PayoutRatio: GateType.get('PayoutRatio').value,
                File: file
              } as GateType;
              console.log(updateGate);
              this.references.updateGateType(updateGate).then(result => {
                if (result.Logo) {
                  result.Files.forEach(file => {
                    if (result.Logo === file.StoreId) {
                      result.Logo = file.FileLink;
                    }
                  });
                }
                Object.assign(Gate, result);
              }).catch(reject => {
                this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
              });
            }).catch(error => {
              this.app.say('warn', 'Error: ' + error.message,
                100, null, null, 'OK');
            });
          });
        } else {
          console.log('No File Update');
          const updateGate = {
            Id: Gate.Id,
            FullName: GateType.get('FullName').value,
            Description: GateType.get('Description').value,
            AcquiringSystems: GateType.get('AcquiringSystems').value,
            PayoutSystems: GateType.get('PayoutSystems').value,
            TargetTerms: GateType.get('TargetTerms').value,
            ProhibitedTerms: GateType.get('ProhibitedTerms').value,
            AcquiringRatio: GateType.get('AcquiringRatio').value,
            PayoutRatio: GateType.get('PayoutRatio').value,
          } as GateType;
          if (!File) {
            updateGate.File = null;
            updateGate.Logo = null;
          }
          console.log(updateGate);
          this.references.updateGateType(updateGate).then(resolve => {
            // resolve.Logo = resolve.Logo ? this.sanitizer.bypassSecurityTrustUrl(resolve.Logo) : null;
            Object.assign(Gate, resolve);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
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
