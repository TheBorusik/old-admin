import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {Validators} from '@angular/forms';
import {AdminAreaService, Release, Script} from '../../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';

@Component({
  selector: 'app-releases.metadata.dialog',
  templateUrl: './releases.metadata.dialog.component.html',
  styleUrls: ['./releases.metadata.dialog.component.scss']
})
export class ReleasesMetadataDialogComponent implements OnInit {

  pending: boolean;
  dataSource: MatTableDataSource<Script>;
  TableNames: string[];

  dataColumns = ['Name', 'Value', 'Action'];

  constructor(public dialogRef: MatDialogRef<ReleasesMetadataDialogComponent>,
              public app: AppService,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: { Release: Release }) {

    this.dataSource = new MatTableDataSource<Script>();
  }

  ngOnInit(): void {
    this.pending = true;
    this.admin.getReleaseMetaDataRelatedData(this.data.Release.Version)
      .then(result => {
        this.dataSource.data = result.Scripts;
        this.TableNames = result.TableNames;
      })
      .finally(() => this.pending = false)
  }

  onSubmit() {
    this.pending = true;
    this.admin.updateReleaseMetaData(this.data.Release.Version, this.dataSource.data)
      .then(_ => this.dialogRef.close(true))
      .finally(() => this.pending = false)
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
      Postfix: ['', Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {type: 'select', label: 'TableName', control: 'TableName', options: this.TableNames},
        {type: 'input', label: 'Postfix', control: 'Postfix',},
      ]
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const {TableName, Postfix} = dialog.componentInstance.FormGroup.value;
        const data = this.dataSource.data;
        if (!data.find(x => x.TableName === TableName && x.Postfix === Postfix)) {
          data.push({TableName, Postfix, Value: ''});
          this.dataSource.data = data;
        } else {
          this.app.say('warn', `${TableName}.${Postfix}.sql already exist`, 100, undefined, undefined, 'OK');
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
    this.dataSource.data = data;
  }

  getScriptName(script: Script) {
    return `${script.TableName}.${script.Postfix}.sql`;
  }
}
