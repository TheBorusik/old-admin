import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatTableDataSource} from '@angular/material/table';
import {AppService} from '../../../../../_services/app/app.service';
import {MatDialogRef} from '@angular/material/dialog';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-localization-import-dialog',
  templateUrl: './localization-import-dialog.component.html',
  styleUrls: ['./localization-import-dialog.component.scss']
})
export class LocalizationImportDialogComponent implements OnInit {
  paginator: MatPaginator;
  paginatorPageIndex: number;
  pageSize: number;
  LocalizationColumns = ['Language', 'Application', 'Context', 'KeyId', 'Key', 'Translation', 'Translated'];
  FileName;
  DataSource = new MatTableDataSource<any>();

  constructor(public app: AppService, public admin: AdminAreaService, public dialogRef: MatDialogRef<LocalizationImportDialogComponent>,) {
    this.app.getStorage('LocalizationImportPageSize').then(result => {
      this.pageSize = result ? Number(result) : 10;
    });

  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.DataSource.paginator = this.paginator;
      this.app.setStorage('LocalizationImportPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
    }
  }

  setPageSize() {
    this.pageSize = this.paginator.pageSize;
    this.app.setStorage('LocalizationImportPageSize', this.paginator.pageSize);
  }

  ngOnInit(): void {
  }

  loadFile(type: string, event: any) {
    this.app.importFromExcelFile(type, event).then(result => {
      this.DataSource.data = result.jsonData;
      this.FileName = result.file.name;
    }).catch(() => {
      this.FileName = null;
    });
  }


  import() {
    this.admin.importLocalizationTranslates(this.DataSource.data)
      .then((result) => {
        this.app.say('accent', result.Info, 10);
        this.dialogRef.close();
      }).catch(error => {
      this.app.say('warn', error);
    });
  }
}
