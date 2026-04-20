import {Component, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {
  ErrorMapping,
  ErrorReference,
  GateType, PatternInfo,
  ReferencesService
} from '../../../../_services/references/references.service';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {animate, state, style, transition, trigger} from "@angular/animations";

@Component({
  selector: 'app-error-mapping',
  templateUrl: './error-mapping.component.html',
  styleUrls: ['./error-mapping.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})

export class ErrorMappingComponent implements OnInit {
  displayedColumns: string[] = ['InternalCode', 'Code', 'Message', 'Description', 'Status', 'Action'];
  displayedGateColumns: string[] = ['Gate', 'GateCode', 'Code', 'Message', 'ClientMessage', 'Description', 'Status', 'Action'];
  displayedPatternColumns: string[] = ['Priority', 'RegExp', 'Code', 'Message', 'MapMessage', 'Action'];
  dataSource = new MatTableDataSource<ErrorMapping>(this.references.ERROR_MAPPING_DATA);
  expandedErrorMapping: ErrorMapping;

  GateFilter: FormGroup = this.formBuilder.group({
    Gate: ['', Validators.required]
  });
  SelectedTab: string;
  message: string;
  Gates: GateType[];
  ErrorReference: ErrorReference[];

  constructor(public app: AppService, public references: ReferencesService, private formBuilder: FormBuilder) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'error_mapping';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/error_mapping');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getAuthErrorMapping();
        this.getReferences();
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(type: string) {
    this.dataSource.data = [];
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
      this.references.ERROR_MAPPING_DATA = resolve.sort((a, b) => {
        if (a.InternalCode > b.InternalCode) return 1;
        if (a.InternalCode < b.InternalCode) return -1;
        return 0;
      });
      this.dataSource.data = this.references.ERROR_MAPPING_DATA;
      this.message = null;
    }).catch(reject => {
      this.message = reject;
    });
  }

  getGateErrorMapping() {
    this.message = 'Getting Gate Error Mapping...';
    this.references.getGateErrorMapping(this.GateFilter.get('Gate').value).then(resolve => {
      this.references.ERROR_MAPPING_DATA = resolve.sort((a, b) => {
        if (a.GateCode > b.GateCode) return 1;
        if (a.GateCode < b.GateCode) return -1;
        return 0;
      });
      if (this.expandedErrorMapping)
        this.expandErrorMapping(this.references.ERROR_MAPPING_DATA.find(x => x.GateCode == this.expandedErrorMapping.GateCode && x.Gate == this.expandedErrorMapping.Gate));
      this.dataSource.data = this.references.ERROR_MAPPING_DATA;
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

  deletePatternGateErrorMapping(map: ErrorMapping, pattern: PatternInfo) {
    const dialog = this.app.dialogue('Templates', 'delete_forever',
      `Do you want to remove Pattern Error Map "${map.GateCode}" > "${map.Message}" ?`,
      null,
      null, {
        width: '40%',
        Theme: 'warn',
        Submit: 'Remove'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        map.Patterns = map.Patterns.filter(x => x != pattern);
        this.references.upsertGateErrorMapping(map)
          .then(() => {
            this.getGateErrorMapping();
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
        Submit: map ? 'Save' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      InternalCode: [{value: map?.InternalCode, disabled: !!map}, Validators.required],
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

  upsertPatternGateErrorMapping(map: ErrorMapping, pattern: PatternInfo = null) {
    const dialog = this.app.dialogue('Templates', pattern ? 'edit_note' : 'add_circle',
      pattern ? `Edit Pattern Gate Error Mapping` : 'Create Pattern Gate Error Mapping', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: pattern ? 'Save' : 'Create'
      });

    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Priority: [pattern?.Priority, Validators.required],
      RegExp: [pattern?.RegExp, Validators.required],
      Code: [pattern?.Code, Validators.required],
      Message: [pattern?.Message],
      MapMessage: [pattern?.MapMessage ?? true, Validators.required]
    });

    dialog.componentInstance.FormGroup.get('Code').valueChanges.subscribe(value => {
      const map = this.ErrorReference.find(ref => ref.Code === value);
      dialog.componentInstance.FormGroup.get('Message').setValue(map.Message);
      dialog.componentInstance.FormGroup.get('MapMessage').setValue(map.MapMessage);
    });
    dialog.componentInstance.FormGroup.get('Priority').valueChanges.subscribe(value => {
      const priorities = map.Patterns.filter(x => x != pattern).map(pattern => pattern.Priority);
      if (priorities.includes(value)) {
        dialog.componentInstance.FormGroup.get('Priority').setErrors({invalid: 'This priority already exists'})
      }
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'RegExp',
          control: 'RegExp'
        }
      ],
      [
        {
          type: 'select',
          label: 'Code',
          control: 'Code',
          options: this.ErrorReference,
          tooltip: 'Description',
          prop: 'Code',
          propName: 'Description',
        },
        {
          type: 'input',
          label: 'Message',
          control: 'Message'
        }
      ],
      [
        {
          type: 'number',
          label: 'Priority',
          control: 'Priority'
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
        let newPattern = dialog.componentInstance.FormGroup.value;
        let patterns = map.Patterns.filter(x => x != pattern);
        patterns.push(newPattern);
        map.Patterns = patterns;

        this.references.upsertGateErrorMapping(map)
          .then(() => {
            this.getGateErrorMapping();
          })
          .catch(e => {
            console.log(e);
          });

      }
    });
  }

  upsertGateErrorMapping(map?: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', map ? 'edit_note' : 'add_circle',
      map ? `Edit Gate Error Mapping` : 'Create Gate Error Mapping', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: map ? 'Save' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      Gate: [{value: this.GateFilter.get('Gate').value, disabled: true}],
      GateCode: [{value: map?.GateCode, disabled: !!map}, Validators.required],
      Code: [map?.Code, Validators.required],
      Message: [map?.Message, Validators.required],
      ClientMessage: [map?.ClientMessage, Validators.required],
      Description: [map?.Description, Validators.required],
      Status: [map?.Status, Validators.required],
      MapMessage: [map?.MapMessage, Validators.required]
    });
    dialog.componentInstance.FormGroup.get('Message').disable();
    dialog.componentInstance.FormGroup.get('ClientMessage').disable();
    dialog.componentInstance.FormGroup.get('Code').valueChanges.subscribe(value => {
      const map = this.ErrorReference.find(ref => ref.Code === value);
      dialog.componentInstance.FormGroup.get('Message').setValue(map.Message);
      dialog.componentInstance.FormGroup.get('ClientMessage').setValue(map.ClientMessage);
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
          label: 'ClientMessage',
          control: 'ClientMessage'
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
          GateCode: dialog.componentInstance.FormGroup.get('GateCode').value,
          Message: dialog.componentInstance.FormGroup.get('Message').value,
          ClientMessage: dialog.componentInstance.FormGroup.get('ClientMessage').value,
          Patterns: map?.Patterns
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

  expandErrorMapping(model: ErrorMapping) {
    if (model) {
      model.Patterns = model.Patterns.sort((a, b) => a.Priority - b.Priority);
    }
    this.expandedErrorMapping = model;
  }

}

