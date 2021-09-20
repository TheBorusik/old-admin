import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {ErrorMapping, ReferencesService} from '../../../../_services/references/references.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {Validators} from '@angular/forms';

@Component({
  selector: 'app-error-mapping',
  templateUrl: './error-mapping.component.html',
  styleUrls: ['./error-mapping.component.scss']
})

export class ErrorMappingComponent implements OnInit {
  displayedColumns: string[] = ['InternalCode', 'Code', 'Message', 'Description', 'Status', 'Action'];
  dataSource = new MatTableDataSource<ErrorMapping>(this.references.ERROR_MAPPING_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'error-mapping';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/error-mapping');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getErrorMapping();
        this.sort.direction = 'asc';
        this.sort.active = 'InternalCode';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getErrorMapping() {
    this.message = 'Getting Error Mapping...';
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
            this.getErrorMapping();
          })
          .catch();
      }
    });
  }

  upsertErrorMapping(map?: ErrorMapping) {
    const dialog = this.app.dialogue('Templates', map ? 'border_color' : 'add_circle',
      map ? `Edit Error Mapping` : 'Create Error Mapping', null, null, {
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
              this.getErrorMapping();
            }
          })
          .catch(() => {
            this.upsertErrorMapping(ErrorMap);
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

