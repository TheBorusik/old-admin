import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {Validators} from '@angular/forms';

@Component({
  selector: 'app-operation-types',
  templateUrl: './operation-types.component.html',
  styleUrls: ['./operation-types.component.scss']
})
export class OperationTypesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['Name', 'PaymentMethod', 'Direction', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.OPERATION_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'operation-type';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/operation-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getOperationType();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getOperationType() {
    this.message = 'Getting Operation Type...';
    this.references.getOperationType().then(resolve => {
      this.references.OPERATION_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<Type>(this.references.OPERATION_TYPE_DATA);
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

  addOperationType() {
    this.references.addOperationTypeRelatedData().then(({Directions, PaymentMethods}) => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create new Operation Type', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: ['', Validators.required],
        PaymentMethod: ['', Validators.required],
        Direction: ['', Validators.required],
        Description: ['', Validators.required],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'select',
            label: 'Payment Method',
            control: 'PaymentMethod',
            options: PaymentMethods,
          },
          {
            type: 'select',
            label: 'Direction',
            control: 'Direction',
            options: Directions,
          },
          {
            type: 'input',
            label: 'Description',
            control: 'Description',
          }
        ],
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const operation = {
            ...dialog.componentInstance.FormGroup.value,
          };
          this.references.addOperationType(operation).then(_ => {
            this.getOperationType();
          });
        }
      });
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
