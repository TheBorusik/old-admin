import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {GateType, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {DomSanitizer} from '@angular/platform-browser';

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

  constructor(public app: AppService, public references: ReferencesService, private sanitizer: DomSanitizer) {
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
        item.Logo = item.Logo ? this.sanitizer.bypassSecurityTrustUrl(item.Logo) : null;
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
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateGate = {
          Id: Gate.Id,
          FullName: dialog.componentInstance.GateType.get('FullName').value,
          Description: dialog.componentInstance.GateType.get('Description').value,
          AcquiringSystems: dialog.componentInstance.GateType.get('AcquiringSystems').value,
          PayoutSystems: dialog.componentInstance.GateType.get('PayoutSystems').value,
          TargetTerms: dialog.componentInstance.GateType.get('TargetTerms').value,
          ProhibitedTerms: dialog.componentInstance.GateType.get('ProhibitedTerms').value,
          AcquiringRatio: dialog.componentInstance.GateType.get('AcquiringRatio').value,
          PayoutRatio: dialog.componentInstance.GateType.get('PayoutRatio').value,
          Logo: dialog.componentInstance.file ? dialog.componentInstance.file['changingThisBreaksApplicationSecurity'] : '',
        } as GateType;
        this.references.updateGateType(updateGate).then(resolve => {
          resolve.Logo = resolve.Logo ? this.sanitizer.bypassSecurityTrustUrl(resolve.Logo) : null;
          Object.assign(Gate, resolve);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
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
