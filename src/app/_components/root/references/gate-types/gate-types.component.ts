import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {
  GateRestriction,
  GateType,
  PaymentMethodBinding,
  ReferencesService,
  Type
} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatPaginator} from '@angular/material/paginator';
import {AbstractControl, FormBuilder, FormControl, Validators} from '@angular/forms';
import {CdkDragDrop, moveItemInArray} from "@angular/cdk/drag-drop";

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

  ProtocolFieldStructure: { Name: string; Type: string; Required: boolean; Options?: string[] }[];
  Bindings: PaymentMethodBinding[] = [];
  gateRestrictions: GateRestriction[] = [];
  Fields: any[];// { Id: number, Fields: { Type: string, Control: string, Options: string }[], Form: FormGroup }[] = [];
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

  constructor(public app: AppService, public references: ReferencesService, private formBuilder: FormBuilder) {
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

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.Fields, event.previousIndex, event.currentIndex);
    this.Fields.forEach((item, index) => {
      item.Order = index + 1
    });
    this.references.updateGateProtocolFields(this.expandedGate.Name, this.Fields).then(() => {
    });
  }

  expandGate(gate: GateType | null) {
    this.Fields = [];
    this.gateRestrictions = [];
    this.Bindings = [];
    this.expandedGate = gate;
    if (this.expandedGate) {
      this.references.getRelatedDataGateProtocolFields(gate.Name).then(RelatedData => {
        this.ProtocolFieldStructure = RelatedData.ProtocolFieldStructure;
        this.references.getGateProtocolFields(gate.Name).then(GateProtocolFields => {
          GateProtocolFields?.forEach((GateFiled, index) => {
            this.Fields.push({Id: index, ...GateFiled});
          });
          this.Fields.sort((a, b) => {
            if (a.Order > b.Order) {
              return 1;
            } else {
              return -1;
            }
          });
        });
      });
      this.references.getPaymentMethodBindingsByGate(gate.Name).then(PaymentMethodBindings => {
        this.Bindings = PaymentMethodBindings;
      });
      this.references.getGateRestrictions(this.expandedGate.Name).then(restrictions => {
        this.gateRestrictions = restrictions;
      })
    }
  }

  addPaymentMethodBinding() {
    this.references.getRelatedDataPaymentMethodBinding(this.expandedGate.Name).then(({Operations}) => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create new Payment Method Binding', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Operation: ['', Validators.required],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Operation Type',
            control: 'Operation',
            options: Operations,
            fullValue: true,
            prop: 'Name',
            propName: 'Description'
          }
        ],
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {

          const {Direction, Name, PaymentMethod} = dialog.componentInstance.FormGroup.get('Operation').value;
          const newBinding = {Direction, Operation: Name, PaymentMethod, Gate: this.expandedGate.Name};
          this.references.addPaymentMethodBinding(newBinding).then(result => {
            this.references.getPaymentMethodBindingsByGate(this.expandedGate.Name).then(PaymentMethodBindings => {
              this.Bindings = PaymentMethodBindings;
            });
          });
        }
      });
    });
  }

  addField() {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Create new Protocol Field', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Create'
      });
    const Fields = [];
    const Form = this.formBuilder.group({});
    this.ProtocolFieldStructure.forEach(FieldStructure => {
      Form.registerControl(FieldStructure.Name, new FormControl(FieldStructure.Type === 'boolean' ? false : null, FieldStructure.Required ? Validators.required : null));
      Fields.push({
        type: FieldStructure.Type,
        label: FieldStructure.Name,
        control: FieldStructure.Name,
        options: FieldStructure.Options,
      });
    });
    let SortedFields = Fields.sort(a => {
      return a.type === 'boolean' ? -1 : 0;
    })
    Form.get('Type').valueChanges.subscribe(type => SortedFields.forEach(field => {
      if (field.label === 'DefaultValue') {
        field.type = type === 'file' ? 'fileControl' : type;
        (Form.get('DefaultValue') as AbstractControl).setValue(null);
      }
    }))
    dialog.componentInstance.FormGroup = Form;
    dialog.componentInstance.FormFields = [SortedFields];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const newField = {
          Id: this.Fields.length !== 0 ? this.Fields.reduce((prev, curr) => curr.Id > prev.Id ? curr : prev).Id + 1 : 1,
          ...dialog.componentInstance.FormGroup.value
        };
        this.references.updateGateProtocolFields(this.expandedGate.Name, [...this.Fields, newField]).then(() => {
          this.Fields.push({...newField});
        });
      }
    });
  }

  editField(Filed) {
    const dialog = this.app.dialogue('Templates', 'edit_note',
      `Edit Protocol Field "${Filed.Name}"`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Save'
      });
    const Fields = [];
    const Form = this.formBuilder.group({});
    let defaultValueType;
    this.ProtocolFieldStructure.forEach(FieldStructure => {
      Form.registerControl(FieldStructure.Name, new FormControl(Filed[FieldStructure.Name], FieldStructure.Required ? Validators.required : null));
      if (FieldStructure.Name === 'Type') {
        defaultValueType = Filed[FieldStructure.Name];
      }
      Fields.push({
        type: FieldStructure.Type,
        label: FieldStructure.Name,
        control: FieldStructure.Name,
        options: FieldStructure.Options
      });
    });
    Fields.forEach(field => {
      if (field.label === 'DefaultValue') {
        field.type = defaultValueType === 'file' ? 'fileControl' : defaultValueType;
      }
    })
    let SortedFields = Fields.sort(a => {
      return a.type === 'boolean' ? -1 : 0;
    })
    Form.get('Type').valueChanges.subscribe(type => SortedFields.forEach(field => {
      if (field.label === 'DefaultValue') {
        field.type = type === 'file' ? 'fileControl' : type;
        (Form.get('DefaultValue') as AbstractControl).setValue(null);
      }
    }))
    dialog.componentInstance.FormGroup = Form;
    dialog.componentInstance.FormFields = [SortedFields];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.Fields.map(item => {
          if (item.Id === Filed.Id) {
            Object.assign(item, {...dialog.componentInstance.FormGroup.value});
          }
        });
        this.references.updateGateProtocolFields(this.expandedGate.Name, this.Fields).then(() => {
        });
      }
    });
  }

  removeFiled(Filed) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Protocol Field "${Filed.Name}" ?`, null, null,
      {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.Fields.forEach((item, i) => {
          if (item.Id === Filed.Id) {
            this.Fields.splice(i, 1);
            this.references.updateGateProtocolFields(this.expandedGate.Name, this.Fields).then(() => {
            });
          }
        });
      }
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
          this.Bindings.forEach((item, i) => {
            if (item.Id === PaymentMethodBinding.Id) {
              this.Bindings.splice(i, 1);
            }
          });
        });
      }
    });

  }

  showAllowedName() {
    const Fruits = [...this.app.Fruits.map((value: any) => value.replaceAll(' ', '_').toUpperCase())];
    this.references.GATE_TYPE_DATA.map(value => value.Name).forEach(item => {
      Fruits.forEach((fruit: any, i) => {
        if (fruit === item) {
          Fruits.splice(i, 1);
        }
      });
    });
    this.app.showContext(Fruits, 'Allowed Gate Names', Fruits.length + ' items');
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  addGateRestriction() {
    this.references.getRelatedDataGateRestrictions(this.expandedGate.Name).then(res => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create new Gate Restriction', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Gate: [{value: this.expandedGate.Id, disabled: true}, Validators.required],
        Currency: ['', Validators.required],
        PaymentMethod: ['', Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Gate',
            control: 'Gate',
            options: [this.expandedGate],
            prop: 'Id',
            propName: 'Name',
          },
          {
            type: 'select',
            label: 'Currency',
            control: 'Currency',
            options: res.Currencies,
          },
          {
            type: 'select',
            label: 'PaymentMethod',
            control: 'PaymentMethod',
            options: res.PaymentMethodBindings,
            prop: 'Id',
            propName: 'BindingDisplayName'
          }
        ],
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const formValue = dialog.componentInstance.FormGroup.value;
          this.references.addGateRestriction({Currency: formValue.Currency, PaymentMethodBindingId: formValue.PaymentMethod}).then(res => {
            this.gateRestrictions.push(res);
          });
        }
      });
    });
  }

  deleteGateRestriction(Id: number) {
    this.references.deleteGateRestriction(Id).then(() => {
      this.gateRestrictions.forEach((item, i) => {
        if (item.Id === Id) {
          this.gateRestrictions.splice(i, 1);
        }
      });
    });
  }
}
