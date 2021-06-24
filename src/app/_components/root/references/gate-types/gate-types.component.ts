import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {Gate, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-gate-types',
  templateUrl: './gate-types.component.html',
  styleUrls: ['./gate-types.component.scss']
})
export class GateTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.GATE_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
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

  updateGateType(Gate: Gate) {
    const dialog = this.app.dialogue('Gate', 'border_color',
      'Edit Gate', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      dialog.componentInstance.Gate.get('Name').setValue(Gate.Name);
      // dialog.componentInstance.Operator.get('Surname').setValue(Gate.Surname);
      // dialog.componentInstance.Operator.get('Phone').setValue(Gate.Phone);
      // dialog.componentInstance.Operator.get('Email').setValue(Gate.Email);
      // dialog.componentInstance.Operator.get('Email').disable();
      // dialog.componentInstance.Operator.get('AuthId').setValue(Gate.AuthId);
      // dialog.componentInstance.Operator.get('AuthId').disable();
      // dialog.componentInstance.Operator.get('MercId').setValue(Gate.MercId);
      // dialog.componentInstance.Operator.get('MercId').disable();
      // dialog.componentInstance.AdditionalData = JSON.stringify(Gate.AdditionalData, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const updateGate = {
          Id: Gate.Id,

          // Name: dialog.componentInstance.Operator.get('Name').value,
          // Phone: dialog.componentInstance.Operator.get('Phone').value,
          // Email: dialog.componentInstance.Operator.get('Email').value,
          // Surname: dialog.componentInstance.Operator.get('Surname').value,
          // MercId: dialog.componentInstance.Operator.get('MercId').value,
          // AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData),
        } as Gate;
        this.references.updateGateType(updateGate).then(resolve => {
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
