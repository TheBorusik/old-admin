import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {GateType, PaymentMethod, PaymentMethodBinding, ReferencesService, Type} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatPaginator} from '@angular/material/paginator';
import {Validators} from '@angular/forms';

@Component({
  selector: 'app-gate-types',
  templateUrl: './gate-types.component.html',
  styleUrls: ['./gate-types.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class GateTypesComponent implements AfterViewInit {
  displayedColumns: string[] = ['Id', 'Name', 'Description', 'Action'];
  dataSource = new MatTableDataSource<Type>(this.references.GATE_TYPE_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  allPaymentMethodType: PaymentMethod[] = [];
  bindings: PaymentMethodBinding[] = [];
  expandedGate: GateType;

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  message: string;

  monacoOption = {
    theme: this.app.AppMode === 'light-theme' ? 'vs' : 'vs-dark',
    language: 'json',
    readOnly: true
  };

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'gate-type';
    this.app.getStorage('GatePageSize')
      .then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('GatePageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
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
    this.references.getAllPaymentMethodTypes()
      .then(result => {
        this.allPaymentMethodType = result;
      });
    this.references.getGateType()
      .then(resolve => {
        this.references.GATE_TYPE_DATA = resolve;
        this.dataSource = new MatTableDataSource<Type>(this.references.GATE_TYPE_DATA);
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        this.message = null;
      })
      .catch(reject => {
        this.message = 'Error';
        if (reject) {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        }
      });
  }

  expandGate(gate: GateType | null) {
    this.bindings = [];
    this.expandedGate = gate;
    if (this.expandedGate) {
      this.references.getPaymentMethodBindingsByGate(gate.Name).then(result => {
        result.forEach(Binding => {
          this.allPaymentMethodType.forEach(PaymentMethod => {
            if (Binding.PaymentMethodId === PaymentMethod.Id) {
              Binding.PaymentMethodData = PaymentMethod;
            }
          });
        });
        this.bindings = result;
      });
    }
  }

  addPaymentMethodBinding() {
    this.references.getAllPaymentMethodTypes()
      .then(PaymentMethods => {
        this.allPaymentMethodType = PaymentMethods;
        this.references.getOperationType().then(Operations => {
          const dialog = this.app.dialogue('Templates', 'add_circle',
            'Create new Payment Method Binding', null, null, {
              width: '40%',
              Theme: 'accent',
              Submit: 'Create'
            });
          dialog.componentInstance.FormGroup = this.app.formBuilder.group({
            Operation: ['', Validators.required],
            Direction: ['IN', Validators.required],
            PaymentMethodId: ['', Validators.required],
          });
          dialog.componentInstance.FormFields = [
            [
              {
                type: 'select',
                label: 'Operation Type',
                control: 'Operation',
                options: Operations,
                prop: 'Name'
              },
              {
                type: 'select',
                label: 'Direction',
                control: 'Direction',
                options: ['IN', 'OUT']
              },
              {
                type: 'select',
                label: 'Payment Method',
                control: 'PaymentMethodId',
                options: PaymentMethods,
                prop: 'Id',
                propName: 'Name'
              }
            ],

          ];
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              const newBinding = {
                ...dialog.componentInstance.FormGroup.value,
                Gate: this.expandedGate.Name
              };
              this.references.addPaymentMethodBinding(newBinding).then(result => {
                this.allPaymentMethodType.forEach(PaymentMethod => {
                  if (result.PaymentMethodId === PaymentMethod.Id) {
                    result.PaymentMethodData = PaymentMethod;
                    this.bindings.push(result);
                  }
                });
              });
            }
          });
        });
      });
  }

  deletePaymentMethodBinding(PaymentMethodBinding: PaymentMethodBinding) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Payment Method Binding "${PaymentMethodBinding.Id} - ${PaymentMethodBinding.Operation}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.references.deletePaymentMethodBinding(PaymentMethodBinding.Id).then(() => {
          this.bindings.forEach((item, i) => {
            if (item.Id === PaymentMethodBinding.Id) {
              this.bindings.splice(i, 1);
            }
          });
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
