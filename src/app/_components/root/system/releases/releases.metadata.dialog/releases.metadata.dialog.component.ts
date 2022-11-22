import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {Validators} from '@angular/forms';
import {
  AdminAreaService,
  Release,
  Script
} from '../../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {CdkDragDrop, moveItemInArray} from "@angular/cdk/drag-drop";

@Component({
  selector: 'app-releases.metadata.dialog',
  templateUrl: './releases.metadata.dialog.component.html',
  styleUrls: ['./releases.metadata.dialog.component.scss']
})
export class ReleasesMetadataDialogComponent implements OnInit {

  dataSource: MatTableDataSource<Script>;
  TableNames: string[];

  dataColumns = ['Order', 'Name', 'Value', 'Action'];

  constructor(public dialogRef: MatDialogRef<ReleasesMetadataDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release }) {

    this.dataSource = new MatTableDataSource<Script>();
  }

  ngOnInit(): void {
    this.getRelatedData();
  }

  getRelatedData() {
    this.admin.getReleaseMetaDataRelatedData(this.data.Release.Version)
      .then(result => {
        this.dataSource.data = result.Scripts;
        this.TableNames = result.TableNames;
      })
  }

  onSubmit() {
    this.admin.updateReleaseMetaData(this.data.Release.Version, this.dataSource.data)
      .then(_ => this.dialogRef.close(true))
  }

  dropScript = (event: CdkDragDrop<Script[]>, table) => {
    if (event.previousIndex != event.currentIndex) {
      moveItemInArray(this.dataSource.data, event.previousIndex, event.currentIndex);
      table.renderRows();
      this.changeOrder(event.previousIndex + 1, event.currentIndex + 1);
    }
  };

  changeOrder(previousOrder: number, nextOrder: number): void {
    this.admin.changeOrderReleaseMetaData(this.data.Release.Version, previousOrder, nextOrder)
      .then(result => {
        this.dataSource.data = result.Scripts;
      })
  }

  addScript() {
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
      ScriptName: ['', Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {type: 'select', label: 'TableName', control: 'TableName', options: this.TableNames},
        {type: 'input', label: 'ScriptName', control: 'ScriptName',},
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const {TableName, ScriptName} = dialog.componentInstance.FormGroup.value;
        const data = this.dataSource.data;
        if (!data.find(x => x.TableName === TableName && x.ScriptName === ScriptName)) {
          this.admin.addReleaseMetaDataScript(this.data.Release.Version, TableName, ScriptName)
            .then(result => {
              this.dataSource.data = result.Scripts;
            })
        } else {
          this.app.say('warn', `${this.getScriptNameInternal(TableName, ScriptName)} already exist`, 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  editScriptValue(script: Script) {
    const dialog = this.app.dialogue(this.data.Release.IsBlocked ? 'CodeMirror' : 'EditCodeMirror', 'launch',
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
        const index = data.findIndex((x => x.TableName == script.TableName && x.ScriptName == script.ScriptName));
        data[index].Value = dialog.componentInstance.additional['CodeMirror'];
        this.dataSource.data = data;
      }
    });
  }

  deleteScript(script: Script) {
    this.admin.deleteReleaseMetaDataScript(this.data.Release.Version, script.TableName, script.ScriptName)
      .then(result => {
        this.dataSource.data = result.Scripts;
      })
  }


  getScriptName(script: Script) {
    return this.getScriptNameInternal(script.TableName, script.ScriptName)
  }

  private getScriptNameInternal(tableName: string, scriptName: string) {
    return `${tableName}.${scriptName}.V${this.data.Release.Version}.sql`;
  }
}
