import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {CrudService} from "../../../../../_services/crud/crud.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AdminAreaService, Release, Scheduled, Script} from "../../../../../_services/admin-area/admin-area.service";
import {MatTableDataSource} from "@angular/material/table";

export interface ReleasesMetadataDialogComponentData {
  Enabled: boolean;
  Scripts: Script[]
}


@Component({
  selector: 'app-releases.metadata.dialog',
  templateUrl: './releases.metadata.dialog.component.html',
  styleUrls: ['./releases.metadata.dialog.component.scss']
})
export class ReleasesMetadataDialogComponent implements OnInit {

  public pending: boolean;
  public dataSource: MatTableDataSource<Script>

  dataColumns = ['TableName', 'Postfix', 'Value', 'Action'];

  constructor(public dialogRef: MatDialogRef<ReleasesMetadataDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: ReleasesMetadataDialogComponentData) {

    this.dataSource = new MatTableDataSource<Script>(data.Scripts);
  }

  ngOnInit(): void {

  }

  onSubmit() {
    this.dialogRef.close({...this.data, ...{Scripts: this.dataSource.data}});
  }

  addScript() {
    this.admin.releaseMetaDataRelatedData().then(tables => {
      const dialog = this.app.dialogue('Templates', 'code', `Add new script`,
        null,
        null,
        {
          width: '40%',
          Theme: 'accent',
          Submit: 'Add'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        TableName: ['', Validators.required],
        Postfix: ['', Validators.required]
      });
      dialog.componentInstance.FormFields = [
        [
          {type: 'select', label: 'TableName', control: 'TableName', options: tables},
          {type: 'input', label: 'Postfix', control: 'Postfix',},
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const {TableName, Postfix} = dialog.componentInstance.FormGroup.value;
          const data = this.dataSource.data;
          if (!data.find(x => x.TableName === TableName && x.Postfix === Postfix)) {
            data.push({TableName, Postfix, Value: ""})
            this.dataSource.data = data;
          } else {
            this.app.say('warn', `${TableName}.${Postfix}.sql already exist`, 100, undefined, undefined, 'OK');
          }
        }
      });
    })
  }

  editScriptValue(script: Script) {
    const dialog = this.app.dialogue('EditCodeMirror', 'launch',
      this.getScriptName(script), 'Value', null, {
        CodeMirror: script.Value,
        Language: 'sql',
        width: '70%',
        height: '70%',
        Submit: 'Save'
      });

    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const data = [...this.dataSource.data];
        const index = data.findIndex((x => x.TableName == script.TableName && x.Postfix == script.Postfix));
        data[index].Value = dialog.componentInstance.additional['CodeMirror'];
        this.dataSource.data = data;
      }
    });
  }

  deleteScript(script: Script) {
    const data = [...this.dataSource.data];
    const index = data.indexOf(script);
    data.splice(index, 1);
    this.dataSource.data = data
  }

  getScriptName(script: Script) {
    return `${script.TableName}.${script.Postfix}.sql`
  }


  applyDataSourceFilter(filterValue: string, dataSource: MatTableDataSource<Script>) {
    dataSource.filterPredicate =
      (data: Script, filters: string) => {
        const matchFilter = [];
        const filterArray = filters.split('+');
        const columns = (<any>Object).values(data);

        filterArray.forEach(filter => {
          const customFilter = [];
          columns.forEach(column => customFilter.push(column ? column.toString().toLowerCase().includes(filter) : null));
          matchFilter.push(customFilter.some(Boolean)); // OR
        });

        return matchFilter.every(Boolean); // AND
      };

    dataSource.filter = filterValue ? filterValue.trim().toLowerCase() : '';
  }


  hasChanges() {
    return JSON.stringify(this.data.Scripts) === JSON.stringify(this.dataSource.data)
  }

}
