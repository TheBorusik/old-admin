import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {ErrorMapping, ErrorReference, GateType, ReferencesService} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';

@Component({
  selector: 'app-error-mapping',
  templateUrl: './error-mapping.component.html',
  styleUrls: ['./error-mapping.component.scss']
})

export class ErrorMappingComponent implements OnInit {
  displayedColumns: string[] = ['InternalCode', 'Code', 'Message', 'Description', 'Status', 'Action'];
  displayedGateColumns: string[] = ['Gate', 'GateCode', 'Code', 'Message', 'Description', 'Status', 'Action'];
  dataSource = new MatTableDataSource<ErrorMapping>(this.references.ERROR_MAPPING_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  GateFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required]
  });
  SelectedTab: string;
  message: string;
  Gates: GateType[];
  ErrorReference: ErrorReference[];

  constructor(public app: AppService, public references: ReferencesService, private formBuilder: FormBuilder) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'error-mapping';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/error-mapping');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAuthErrorMapping();
        this.getReferences();
        this.sort.direction = 'asc';
        this.sort.active = 'InternalCode';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(type: string) {
    this.dataSource = new MatTableDataSource<any>([]);
    this.SelectedTab = type;
    switch (type) {
      case 'AuthErrors': {
        this.getAuthErrorMapping();
        break;
      }
      case 'GateErrors': {
        if (!this.GateFilter.invalid) {
          this.getGateErrorMapping();
        }
        break;
      }
      default : {
        break;
      }
    }
  }

  getReferences() {
    this.references.getErrorMapReferences()
      .then(result => {
        this.ErrorReference = result;
      })
      .catch();
    this.references.getGateType()
      .then(result => {
        this.Gates = result;
      })
      .catch();
  }

  getAuthErrorMapping() {
    this.message = 'Getting Auth Error Mapping...';
    this.references.getErrorMapping().then(resolve => {
      this.references.ERROR_MAPPING_DATA = resolve;
      this.dataSource = new MatTableDataSource<ErrorMapping>(this.references.ERROR_MAPPING_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'InternalCode';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = reject;
    });
  }

  getGateErrorMapping() {
    this.message = 'Getting Gate Error Mapping...';
    this.references.getGateErrorMapping(this.GateFilter.get('Gate').value).then(resolve => {
      this.references.ERROR_MAPPING_DATA = resolve;
      this.dataSource = new MatTableDataSource<ErrorMapping>(this.references.ERROR_MAPPING_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'InternalCode';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = reject;
    });
  }

  deleteErrorMapping(map: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Error Map "${map.InternalCode}" > "${map.Message}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.references.deleteErrorMapping(map.InternalCode)
          .then(() => {
            this.getAuthErrorMapping();
          })
          .catch();
      }
    });
  }

  deleteGateErrorMapping(map: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Error Map "${map.GateCode}" > "${map.Message}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.references.deleteGateErrorMapping(map.Gate, map.GateCode)
          .then(() => {
            this.getGateErrorMapping();
          })
          .catch();
      }
    });
  }

  upsertErrorMapping(map?: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', map ? 'edit_note' : 'add_circle',
      map ? `Edit Auth Error Mapping` : 'Create Auth Error Mapping', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: map ? 'Update' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      InternalCode: [map?.InternalCode, Validators.required],
      Code: [map?.Code, Validators.required],
      Message: [map?.Message, Validators.required],
      Description: [map?.Description, Validators.required],
      Status: [map?.Status, Validators.required],
      MapMessage: [map?.MapMessage, Validators.required],
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Internal Code',
          control: 'InternalCode'
        },
        {
          type: 'input',
          label: 'Code',
          control: 'Code'
        }
      ],
      [
        {
          type: 'input',
          label: 'Message',
          control: 'Message'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ],
      [
        {
          type: 'input',
          label: 'Status',
          control: 'Status'
        },
        {
          type: 'select',
          label: 'Map Message',
          control: 'MapMessage',
          options: [true, false]
        }
      ],
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const ErrorMap = {
          InternalCode: dialog.componentInstance.FormGroup.get('InternalCode').value,
          Code: dialog.componentInstance.FormGroup.get('Code').value,
          Message: dialog.componentInstance.FormGroup.get('Message').value,
          Description: dialog.componentInstance.FormGroup.get('Description').value,
          Status: dialog.componentInstance.FormGroup.get('Status').value,
          MapMessage: dialog.componentInstance.FormGroup.get('MapMessage').value,
        } as ErrorMapping;
        this.references.upsertErrorMapping(ErrorMap)
          .then(() => {
            if (map) {
              Object.assign(map, ErrorMap);
            } else {
              this.getAuthErrorMapping();
            }
          })
          .catch(() => {
            this.upsertErrorMapping(ErrorMap);
          });
      }
    });
  }

  upsertGateErrorMapping(map?: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', map ? 'edit_note' : 'add_circle',
      map ? `Edit Gate Error Mapping` : 'Create Gate Error Mapping', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: map ? 'Update' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Gate: [{value: this.GateFilter.get('Gate').value, disabled: true}],
      GateCode: [map?.GateCode, Validators.required],
      Code: [map?.Code, Validators.required],
      Message: [map?.Message, Validators.required],
      Description: [map?.Description, Validators.required],
      Status: [map?.Status, Validators.required],
      MapMessage: [map?.MapMessage, Validators.required]
    });
    dialog.componentInstance.FormGroup.get('Message').disable();
    dialog.componentInstance.FormGroup.get('Code').valueChanges.subscribe(value => {
      const map = this.ErrorReference.find(ref => ref.Code === value);
      dialog.componentInstance.FormGroup.get('Message').setValue(map.Message);
      dialog.componentInstance.FormGroup.get('Description').setValue(map.Description);
      dialog.componentInstance.FormGroup.get('MapMessage').setValue(map.MapMessage);
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'select',
          label: 'Gate',
          control: 'Gate',
          options: this.Gates.map(value => value.Name)
        },
        {
          type: 'input',
          label: 'Gate Code',
          control: 'GateCode'
        },
        {
          type: 'select',
          label: 'Code',
          control: 'Code',
          options: this.ErrorReference,
          tooltip: 'Description',
          prop: 'Code',
          propName: 'Description',
        }
      ],
      [
        {
          type: 'input',
          label: 'Message',
          control: 'Message'
        },
        {
          type: 'input',
          label: 'Description',
          control: 'Description'
        }
      ],
      [
        {
          type: 'input',
          label: 'Status',
          control: 'Status'
        },
        {
          type: 'select',
          label: 'Map Message',
          control: 'MapMessage',
          options: [true, false]
        }
      ],
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const ErrorMap = {
          ...dialog.componentInstance.FormGroup.value,
          Gate: dialog.componentInstance.FormGroup.get('Gate').value,
          Message: dialog.componentInstance.FormGroup.get('Message').value,
        } as ErrorMapping;
        this.references.upsertGateErrorMapping(ErrorMap)
          .then(() => {
            if (map) {
              Object.assign(map, ErrorMap);
            } else {
              this.getGateErrorMapping();
            }
          })
          .catch(() => {
            this.upsertGateErrorMapping(ErrorMap);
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

