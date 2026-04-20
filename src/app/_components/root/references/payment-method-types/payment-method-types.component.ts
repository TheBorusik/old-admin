import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {
  CheckoutPage,
  CheckoutPageField,
  PaymentMethod,
  ReferencesService
} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {MatPaginator} from '@angular/material/paginator';
import {FormControl, Validators} from '@angular/forms';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {DomSanitizer} from '@angular/platform-browser';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {CdkDragDrop, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop';
import {map, startWith} from 'rxjs/operators';
import {CommandInfo, ObserverService} from '../../../../_services/observer/observer.service';

@Component({
  selector: 'app-payment-method-types',
  templateUrl: './payment-method-types.component.html',
  styleUrls: ['./payment-method-types.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class PaymentMethodTypesComponent implements AfterViewInit {
  displayedColumns: string[] = ['Id', 'Logo', 'Name', 'DisplayName', 'GroupName', 'Description', 'Action'];
  dataSource = new MatTableDataSource<PaymentMethod>(this.references.PAYMENT_METHOD_TYPE_DATA);

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  expandedPaymentMethod: PaymentMethod;

  Commands: CommandInfo[] = [];
  fieldNames: string[] = ['CardNumber', 'Month', 'Year', 'CVC', 'CardHolder', 'Email', 'ExpirationDate'];
  fieldAutocompletes: string[] = ['cc-number', 'cc-exp-month', 'cc-exp-year', 'cc-csc', 'cc-name', 'email'];
  buttonNames: string[] = ['Pay', 'Submit', 'NextStep'];

  @ViewChild(MatSort, {static: true}) sort: MatSort;
  message: string;
  step: number | null;

  constructor(public app: AppService, public references: ReferencesService, private admin: AdminAreaService, private observer: ObserverService, private sanitizer: DomSanitizer) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'payment-method-type';
    this.app.getStorage('PaymentMethodPageSize')
      .then(result => {
        this.pageSize = result ? Number(result) : 5;
      });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('PaymentMethodPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  drop(event: CdkDragDrop<CheckoutPage[]>) {
    moveItemInArray(this.expandedPaymentMethod.Templates.Pages, event.previousIndex, event.currentIndex);
    this.setStep(null);
    // if (this.step === event.previousIndex) {
    //   this.setStep(event.currentIndex);
    // } else if (this.step === event.currentIndex) {
    //   if (event.previousIndex > this.step) {
    //     this.nextStep();
    //   } else {
    //     this.prevStep();
    //   }
    // }
    this.expandedPaymentMethod.Templates.Pages.forEach((item, i) => {
      item.Order = i;
    });
    this.upsertTemplate(this.expandedPaymentMethod);
  }

  dropTemplates(event: CdkDragDrop<any>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex,
      );
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/payment-method-type');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getPaymentMethodType();
        this.sort.direction = 'asc';
        this.sort.active = 'Id';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }


  getPaymentMethodType() {
    this.message = 'Getting Data...';
    this.references.getAllPaymentMethodTypes().then(resolve => {
      this.references.PAYMENT_METHOD_TYPE_DATA = resolve;
      this.dataSource = new MatTableDataSource<PaymentMethod>(this.references.PAYMENT_METHOD_TYPE_DATA);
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

  addPaymentMethodType(PaymentMethod?: PaymentMethod, files?) {
    this.references.getPaymentMethodTypesRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Create new Payment Method', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: [PaymentMethod ? PaymentMethod.Name : '', Validators.required],
        DisplayName: [PaymentMethod ? PaymentMethod.DisplayName : '', Validators.required],
        GroupName: [PaymentMethod ? PaymentMethod.GroupName : '', Validators.required],
        Description: [PaymentMethod ? PaymentMethod.Description : ''],
        File: [PaymentMethod?.File?.FileLink ? PaymentMethod.File.FileLink : null],
        Attributes: [PaymentMethod ? JSON.stringify(PaymentMethod.Attributes, null, 2) : '{}'],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'input',
            label: 'Display Name',
            control: 'DisplayName'
          },
          {
            type: 'select',
            label: 'Group Name',
            control: 'GroupName',
            options: result.PaymentMethodGroups,
          },
          {
            type: 'input',
            label: 'Description',
            control: 'Description'
          }
        ],
        [
          {
            type: 'fileControl',
            label: 'Logo',
            control: 'File',
            accept: 'image/*'
          }
        ],
        [
          {
            type: 'monaco',
            label: 'Attributes:',
            control: 'Attributes'
          }
        ]
      ];
      if (files) {
        dialog.componentInstance.files = files;
        const file = files[0];
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          dialog.componentInstance.file = this.sanitizer.bypassSecurityTrustUrl(reader.result.toString());
        };
      }
      dialog.afterClosed()
        .subscribe(() => {
          const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
          if (dialog.componentInstance.Submit) {
            const newPaymentMethod = {
              ...dialog.componentInstance.FormGroup.value
            };
            newPaymentMethod.Attributes = JSON.parse(newPaymentMethod.Attributes);
            if (files.length > 0) {
              this.admin.registerUploadFile(files[0].name)
                .then(storeId => {
                  this.admin.sendFile(storeId, files)
                    .then(() => {
                      newPaymentMethod.File = {StoreId: storeId, FileName: files[0].name};
                      this.references.addPaymentMethodTypes(newPaymentMethod)
                        .then(result => {
                          this.upsertTemplate(result);
                          this.getPaymentMethodType();
                        })
                        .catch(() => {
                          this.addPaymentMethodType(newPaymentMethod, files);
                        });
                    })
                    .catch(() => {
                      this.app.say('warn', 'Error: Logo not attached',
                        100, null, null, 'OK');
                      newPaymentMethod.File = null;
                      this.references.addPaymentMethodTypes(newPaymentMethod)
                        .then(result => {
                          this.upsertTemplate(result);
                          this.getPaymentMethodType();
                        })
                        .catch(() => {
                          this.addPaymentMethodType(newPaymentMethod, files);
                        });
                    });
                });
            } else {
              newPaymentMethod.File = null;
              this.references.addPaymentMethodTypes(newPaymentMethod)
                .then(result => {
                  this.upsertTemplate(result);
                  this.getPaymentMethodType();
                })
                .catch(() => {
                  this.addPaymentMethodType(newPaymentMethod, files);
                });
            }
          }
        });
    }).catch(() => {
    });
  }

  editPaymentMethodType(PaymentMethod: PaymentMethod, files?) {
    this.references.getPaymentMethodTypesRelatedData().then(result => {
      const dialog = this.app.dialogue('Templates', 'edit_note',
        `Edit Payment Method - ${PaymentMethod.Id}`, null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: [{value: PaymentMethod.Name, disabled: true}, Validators.required],
        DisplayName: [PaymentMethod.DisplayName, Validators.required],
        GroupName: [PaymentMethod.GroupName, Validators.required],
        Description: [PaymentMethod.Description],
        File: [PaymentMethod.File?.FileLink ? PaymentMethod.File.FileLink : null],
        Attributes: [JSON.stringify(PaymentMethod.Attributes, null, 2)],
      });
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'input',
            label: 'Name',
            control: 'Name'
          },
          {
            type: 'input',
            label: 'Display Name',
            control: 'DisplayName'
          },
          {
            type: 'select',
            label: 'Group Name',
            control: 'GroupName',
            options: result.PaymentMethodGroups,
          },
          {
            type: 'input',
            label: 'Description',
            control: 'Description'
          }
        ],
        [
          {
            type: 'fileControl',
            label: 'Logo',
            control: 'File',
            accept: 'image/*'
          }
        ],
        [
          {
            type: 'monaco',
            label: 'Attributes:',
            control: 'Attributes'
          }
        ]
      ];
      if (files) {
        dialog.componentInstance.files = files;
        const file = files[0];
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          dialog.componentInstance.file = this.sanitizer.bypassSecurityTrustUrl(reader.result.toString());
        };
      }
      dialog.afterClosed()
        .subscribe(() => {
          const files = dialog.componentInstance.files ? dialog.componentInstance.files : [];
          if (dialog.componentInstance.Submit) {
            const editedPaymentMethod = {
              Id: PaymentMethod.Id,
              ...dialog.componentInstance.FormGroup.value
            };
            editedPaymentMethod.Attributes = JSON.parse(editedPaymentMethod.Attributes);
            if (files.length > 0) {
              this.admin.registerUploadFile(files[0].name)
                .then(storeId => {
                  this.admin.sendFile(storeId, files)
                    .then(() => {
                      editedPaymentMethod.File = {StoreId: storeId, FileName: files[0].name};
                      this.references.updatePaymentMethodTypes(editedPaymentMethod)
                        .then(() => {
                          this.getPaymentMethodType();
                        })
                        .catch(() => {
                          this.editPaymentMethodType(editedPaymentMethod, files);
                        });
                    })
                    .catch(() => {
                      this.app.say('warn', 'Error: Logo not attached',
                        100, null, null, 'OK');
                      editedPaymentMethod.File = null;
                      this.references.updatePaymentMethodTypes(editedPaymentMethod)
                        .then(() => {
                          this.getPaymentMethodType();
                        })
                        .catch(() => {
                          this.editPaymentMethodType(editedPaymentMethod, files);
                        });
                    });
                });
            } else {
              editedPaymentMethod.File = PaymentMethod.File;
              this.references.updatePaymentMethodTypes(editedPaymentMethod)
                .then(() => {
                  this.getPaymentMethodType();
                })
                .catch(() => {
                  this.editPaymentMethodType(editedPaymentMethod);
                });
            }
          }
        });
    }).catch(() => {
    });
  }


  deletePaymentMethodType(PaymentMethod: PaymentMethod) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Payment Method "${PaymentMethod.Id} - ${PaymentMethod.Name}" ?`,
      '* after that, all Gate Bindings for the selected Payment Method will become deleted!',
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.references.deletePaymentMethodTypes(PaymentMethod.Id).then(() => {
          this.getPaymentMethodType();
        });
      }
    });
  }

  expandPaymentMethod(PaymentMethod: PaymentMethod | null) {
    this.step = null;
    this.expandedPaymentMethod = PaymentMethod;
    if (this.expandedPaymentMethod) {
      this.expandedPaymentMethod.Templates = null;
      this.references.getCheckoutPageTemplates(this.expandedPaymentMethod.Id).then(result => {
        result.Pages.forEach(item => {
          if (item.Type === 'Form' && !item.Submit) {
            item.Submit = {
              Name: 'NULL',
              Command: 'NULL'
            };
          }
        });
        this.expandedPaymentMethod.Templates = result;
      });
    }
  }

  appTemplatePage(PaymentMethod: PaymentMethod) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Add new Page to the Template', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Type: [null, Validators.required],
    });
    const options = ['Form'];
    if (!PaymentMethod.Templates.Pages.find(item => item.Type === 'Redirect')) {
      options.push('Redirect');
    }
    if (!PaymentMethod.Templates.Pages.find(item => item.Type === 'Barcode')
      && !PaymentMethod.Templates.Pages.find(item => item.Type === 'Qrcode')
      && !PaymentMethod.Templates.Pages.find(item => item.Type === 'Status')
      && !PaymentMethod.Templates.Pages.find(item => item.Type === 'Result')) {
      options.push('Status');
      options.push('Barcode');
      options.push('Qrcode');
      options.push('Result');
    }
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: options
        }
      ],
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const page = {
            ...dialog.componentInstance.FormGroup.value,
            Order: PaymentMethod.Templates.Pages.length,
            FieldGroups: []
          } as CheckoutPage;
          if (page.Type === 'Form') {
            page.Submit = {
              Name: 'Pay',
              Command: 'Anonymous.CheckoutPage.Form.Process'
            };
          }
          if (page.Type === 'Status') {
            page.StatusCommand = 'Anonymous.CheckoutPage.Form.Status';
          }
          if (page.Type === 'Result') {
            page.StatusCommand = 'Anonymous.CheckoutPage.Form.Process';
          }
          PaymentMethod.Templates.Pages.push(page);
          this.upsertTemplate(PaymentMethod);
        }
      });
  }

  cloneTemplatePage(Page: CheckoutPage) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      `Clone Page "${Page.Name}" to...`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Clone'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      PaymentMethodId: [null, Validators.required],
      Name: [Page.Name, Validators.required]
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
          control: 'PaymentMethodId',
          options: this.references.PAYMENT_METHOD_TYPE_DATA,
          prop: 'Id',
          propName: 'Name'
        },
      ],
    ];
    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          Page.FieldGroups = Page.FieldGroups ? Page.FieldGroups : [];
          Page.Name = dialog.componentInstance.FormGroup.get('Name').value;
          const PaymentMethodId = dialog.componentInstance.FormGroup.get('PaymentMethodId').value;
          this.references.getCheckoutPageTemplates(PaymentMethodId).then(result => {
            Page.Order = result.Pages.length;
            result.Pages.push(Page);
            this.upsertTemplate({
              Id: PaymentMethodId,
              Templates: result
            });
            console.log(result);
          });
        }
      });
  }

  removeTemplatePage(PaymentMethod: PaymentMethod, Page: CheckoutPage) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Page "${Page.Name}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        PaymentMethod.Templates.Pages.splice(Page.Order, 1);
        this.expandedPaymentMethod.Templates.Pages.forEach((item, i) => {
          item.Order = i;
        });
        this.upsertTemplate(PaymentMethod);
      }
    });
  }

  addTemplatePageFiledGroup(Page: CheckoutPage) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      'Add Filed', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Add'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [null, Validators.required],
      Type: [null, Validators.required],
      JPath: [null, Validators.required],
      Pattern: ['.*'],
      Autocomplete: [null],
      Minlength: [null],
      Maxlength: [null],
      Placeholder: [null],
      Required: [true],
      ColumnWidth: [null, [Validators.max(12), Validators.min(0)]],
      MobileColumnWidth: [null, [Validators.max(12), Validators.min(0)]]
    });
    const filteredNames = dialog.componentInstance.FormGroup.get('Name').valueChanges
      .pipe(
        startWith(''),
        map(Name => Name ? this._fieldNames(Name) : this.fieldNames.slice())
      );
    const filteredAutocomplete = dialog.componentInstance.FormGroup.get('Autocomplete').valueChanges
      .pipe(
        startWith(''),
        map(Name => Name ? this._fieldAutocompletes(Name) : this.fieldAutocompletes.slice())
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'autocomplete',
          label: 'Name',
          control: 'Name',
          options: filteredNames,
          action: setName,
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: ['string', 'number', 'date', 'select', 'password', 'mask'],
          action: setSelectors,
        },
        {
          type: 'input',
          label: 'JPath',
          control: 'JPath'
        },
        {
          type: 'autocomplete',
          label: 'Autocomplete',
          control: 'Autocomplete',
          options: filteredAutocomplete
        },
        {
          type: 'number',
          label: 'Min length',
          control: 'Minlength'
        },
        {
          type: 'number',
          label: 'Max length',
          control: 'Maxlength'
        },
        {
          type: 'number',
          label: 'Column Width',
          control: 'ColumnWidth'
        },
        {
          type: 'number',
          label: 'Mobile Column Width',
          control: 'MobileColumnWidth'
        },
        {
          type: 'input',
          label: 'Placeholder',
          control: 'Placeholder'
        },
        {
          type: 'input',
          label: 'Pattern',
          control: 'Pattern'
        },
        {
          type: 'select',
          label: 'Required',
          control: 'Required',
          options: [true, false]
        }
      ],
    ];

    function setSelectors(type): void {
      if (type === 'select') {
        dialog.componentInstance.FormGroup.registerControl('SelectorId', new FormControl(null, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'number',
          label: 'Selector ID',
          control: 'SelectorId'
        });
      } else {
        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'SelectorId') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('SelectorId');
      }
    }

    function setName(name): void {
      if (dialog.componentInstance.FormFields[0].find(item => item.control === 'JPathYear') && name === 'ExpirationDate') {
        return;
      }
      if (dialog.componentInstance.FormFields[0].find(item => item.control === 'JPath') && name !== 'ExpirationDate') {
        return;
      }
      if (name === 'ExpirationDate') {
        dialog.componentInstance.FormGroup.registerControl('JPathMonth', new FormControl(null, Validators.required));
        dialog.componentInstance.FormGroup.registerControl('JPathYear', new FormControl(null, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPathMonth',
          control: 'JPathMonth'
        })
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPathYear',
          control: 'JPathYear'
        });

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPath') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('JPath');
      } else {
        dialog.componentInstance.FormGroup.registerControl('JPath', new FormControl(null, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPath',
          control: 'JPath'
        })

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPathYear') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPathMonth') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('JPathMonth');
        dialog.componentInstance.FormGroup.removeControl('JPathYear');
      }
    }

    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          Page.FieldGroups = Page.FieldGroups ? Page.FieldGroups : [];
          const field = {
            ...dialog.componentInstance.FormGroup.value,
          };
          Page.FieldGroups.push([field]);
          console.log(Page.FieldGroups);
          this.upsertTemplate(this.expandedPaymentMethod);
        }
      });
  }

  upsertTemplatePageFiled(FieldGroup: CheckoutPageField[], Field?: CheckoutPageField) {
    const dialog = this.app.dialogue('Templates', 'add_circle',
      `${Field ? 'Edit' : 'Add'} Filed`, null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: `${Field ? 'Save' : 'Add'}`
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Name: [Field ? Field.Name : null, Validators.required],
      ColumnWidth: [Field ? Field.ColumnWidth: null, [Validators.max(12), Validators.min(0), Validators.required]],
      MobileColumnWidth: [Field ? Field.MobileColumnWidth: null, [Validators.max(12), Validators.min(0), Validators.required]],
      Type: [Field ? Field.Type : null, Validators.required],
      JPath: [Field ? Field.JPath : null, Validators.required],
      Pattern: [Field ? Field.Pattern : '.*'],
      Autocomplete: [Field ? Field.Autocomplete : null],
      Minlength: [Field ? Field.Minlength : null],
      Maxlength: [Field ? Field.Maxlength : null],
      Placeholder: [Field ? Field.Placeholder : null],
      Required: [Field ? Field.Required : true],
    });
    const filteredNames = dialog.componentInstance.FormGroup.get('Name').valueChanges
      .pipe(
        startWith(''),
        map(Name => Name ? this._fieldNames(Name) : this.fieldNames.slice())
      );
    const filteredAutocomplete = dialog.componentInstance.FormGroup.get('Autocomplete').valueChanges
      .pipe(
        startWith(''),
        map(Name => Name ? this._fieldAutocompletes(Name) : this.fieldAutocompletes.slice())
      );
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'autocomplete',
          label: 'Name',
          control: 'Name',
          options: filteredNames,
          action: setName
        },
        {
          type: 'select',
          label: 'Type',
          control: 'Type',
          options: ['string', 'number', 'date', 'select', 'password', 'mask','phoneNumber'],
          action: setSelectors,
        },
        {
          type: 'input',
          label: 'JPath',
          control: 'JPath'
        },
        {
          type: 'autocomplete',
          label: 'Autocomplete',
          control: 'Autocomplete',
          options: filteredAutocomplete
        },
        {
          type: 'number',
          label: 'Min length',
          control: 'Minlength'
        },
        {
          type: 'number',
          label: 'Max length',
          control: 'Maxlength'
        },
        {
          type: 'number',
          label: 'Column Width',
          control: 'ColumnWidth'
        },
        {
          type: 'number',
          label: 'Mobile Column Width',
          control: 'MobileColumnWidth'
        },
        {
          type: 'input',
          label: 'Placeholder',
          control: 'Placeholder'
        },
        {
          type: 'input',
          label: 'Pattern',
          control: 'Pattern'
        },
        {
          type: 'select',
          label: 'Required',
          control: 'Required',
          options: [true, false]
        }
      ],
    ];
    if (Field) {
      setSelectors(Field.Type);
    }
    if(Field){
      setName(Field.Name);
    }

    function setSelectors(type): void {
      if (type === 'select') {
        dialog.componentInstance.FormGroup.registerControl('SelectorId', new FormControl(Field.SelectorId, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'number',
          label: 'Selector ID',
          control: 'SelectorId'
        });
      } else {
        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'SelectorId') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('SelectorId');
      }
    }

    function setName(name): void {
      if (dialog.componentInstance.FormFields[0].find(item => item.control === 'JPathYear') && name === 'ExpirationDate') {
        return;
      }
      if (dialog.componentInstance.FormFields[0].find(item => item.control === 'JPath') && name !== 'ExpirationDate') {
        return;
      }
      if (name === 'ExpirationDate') {
        dialog.componentInstance.FormGroup.registerControl('JPathMonth', new FormControl(Field?.JPathMonth, Validators.required));
        dialog.componentInstance.FormGroup.registerControl('JPathYear', new FormControl(Field?.JPathYear, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPathMonth',
          control: 'JPathMonth'
        })
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPathYear',
          control: 'JPathYear'
        });

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPath') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('JPath');
      } else {
        dialog.componentInstance.FormGroup.registerControl('JPath', new FormControl(null, Validators.required));
        dialog.componentInstance.FormFields[0].push({
          type: 'input',
          label: 'JPath',
          control: 'JPath'
        })

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPathYear') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });

        dialog.componentInstance.FormFields[0].forEach((item, i) => {
          if (item.control === 'JPathMonth') {
            dialog.componentInstance.FormFields[0].splice(i, 1);
          }
        });
        dialog.componentInstance.FormGroup.removeControl('JPathMonth');
        dialog.componentInstance.FormGroup.removeControl('JPathYear');
      }
    }

    dialog.afterClosed()
      .subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const field = {
            ...dialog.componentInstance.FormGroup.value,
          };
          if (Field) {
            Object.assign(Field, field);
          } else {
            FieldGroup.push(field);
          }
          console.log(FieldGroup);
          this.upsertTemplate(this.expandedPaymentMethod);
        }
      });
  }

  upsertTemplatePageSubmit(Page: CheckoutPage) {
    this.observer.getCommands(true).then(result => {
      this.Commands = result;
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Edit Page Submit', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Name: [Page.Submit.Name, Validators.required],
        Command: [Page.Submit.Command, Validators.required],
      });
      const filteredNames = dialog.componentInstance.FormGroup.get('Command').valueChanges
        .pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value['Name']),
          map(Name => Name ? this._buttonNames(Name) : this.buttonNames.slice())
        );
      const filteredCommand = dialog.componentInstance.FormGroup.get('Command').valueChanges
        .pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value['Name']),
          map(Name => Name ? this._commandName(Name) : this.Commands.slice())
        );
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'autocomplete',
            label: 'Name',
            control: 'Name',
            options: filteredNames
          },
          {
            type: 'autocomplete',
            label: 'Command',
            control: 'Command',
            options: filteredCommand,
            prop: 'Name'
          },
        ],
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            Page.Submit = {
              ...dialog.componentInstance.FormGroup.value,
            };
            this.upsertTemplate(this.expandedPaymentMethod);
          }
        });
    });
  }

  upsertTemplatePageStatusCommand(Page: CheckoutPage) {
    this.observer.getCommands(true).then(result => {
      this.Commands = result;
      const dialog = this.app.dialogue('Templates', 'add_circle',
        'Edit Page Status Command', null, null, {
          width: '40%',
          Theme: 'accent',
          Submit: 'Save'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        Command: [Page.StatusCommand, Validators.required],
      });
      const filteredCommand = dialog.componentInstance.FormGroup.get('Command').valueChanges
        .pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value['Name']),
          map(Name => Name ? this._commandName(Name) : this.Commands.slice())
        );
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'autocomplete',
            label: 'Command',
            control: 'Command',
            options: filteredCommand,
            prop: 'Name'
          },
        ],
      ];
      dialog.afterClosed()
        .subscribe(() => {
          if (dialog.componentInstance.Submit) {
            Page.StatusCommand = dialog.componentInstance.FormGroup.value.Command;
            this.upsertTemplate(this.expandedPaymentMethod);
          }
        });
    });
  }

  removeTemplatePageFiled(Page: CheckoutPage, FieldGroupIndex: number, FieldIndex: number) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Filed "${Page.FieldGroups[FieldGroupIndex][FieldIndex].Name}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        Page.FieldGroups[FieldGroupIndex].splice(FieldIndex, 1);
        if (Page.FieldGroups[FieldGroupIndex].length <= 0) {
          Page.FieldGroups.splice(FieldGroupIndex, 1);
        }
        this.upsertTemplate(this.expandedPaymentMethod);
      }
    });
  }

  upsertTemplate(PaymentMethod: PaymentMethod) {
    this.references.upsertCheckoutPageTemplates(PaymentMethod.Id, PaymentMethod.Templates ? PaymentMethod.Templates : {Pages: []}).then(result => {
      console.log(result);
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  private _fieldNames(name): string[] {
    const filterValue = name.toLowerCase();
    return this.fieldNames.filter(Name => Name.toLowerCase().includes(filterValue));
  }

  private _fieldAutocompletes(name): string[] {
    const filterValue = name.toLowerCase();
    return this.fieldAutocompletes.filter(Name => Name.toLowerCase().includes(filterValue));
  }

  private _buttonNames(name): string[] {
    const filterValue = name.toLowerCase();
    return this.buttonNames.filter(Name => Name.toLowerCase().includes(filterValue));
  }

  private _commandName(name): CommandInfo[] {
    const filterValue = name.toLowerCase();
    return this.Commands.filter(command => command.Name.toLowerCase().includes(filterValue));
  }


}
