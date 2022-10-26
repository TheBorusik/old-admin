import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {FormBuilder} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-file-bindings',
  templateUrl: './file-bindings.component.html',
  styleUrls: ['./file-bindings.component.scss']
})
export class FileBindingsComponent implements AfterViewInit {
  message: string;

  columns: string[] = ['Id', 'StoreId', 'FileName', 'FileType', 'Description', 'Author', 'Owner', 'DateTime', 'Action'];
  dataSource = new MatTableDataSource<any>([]);

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;

  constructor(public app: AppService, public admin: AdminAreaService, private formBuilder: FormBuilder, private sanitizer: DomSanitizer) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'file_bindings';
    this.app.getStorage('FileBindingsPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('FileBindingsPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  setPage(event) {
    this.app.setStorage('FileBindingsPageSize', event.pageSize);
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/file_bindings');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getBindings();
        clearInterval(interval);
      }
    }, 100);
  }

  getBindings() {
    this.admin.getFileBindings()
      .then(result => {
        result.forEach(item => {
          item['ViewDateTime'] = new Date(item.DateTime).toLocaleString('RU');
        });
        this.dataSource = new MatTableDataSource<any>(result);
        this.dataSource.paginator = this.paginator;
        this.message = null;
      });
  }

  updateBinding(FileBinding) {
    const dialog = this.app.dialogue('FileBindings', 'edit_note',
      'Update File Binding', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: 'Update'
      });
    dialog.afterClosed()
      .subscribe((files) => {
        console.log(files);
        if (files.length > 0) {
          this.admin.registerUploadFile(files[0].Name)
            .then(fileId => {
              this.admin.sendFile(fileId, files)
                .then(() => {
                  const updateBinding = {
                    ...FileBinding,
                    StoreId: fileId,
                    FileName: files[0].Name,
                    FileType: files[0].Type
                  };
                  this.admin.updateFileBinding(updateBinding)
                    .then(result => {
                      Object.assign(FileBinding, result);
                    });
                })
                .catch(() => {
                  this.app.say('warn', 'Error: File not attached',
                    100, null, null, 'OK');
                });
            });
        }
      });
  }

  applyFilter(event: Event, source) {
    const filterValue = (event.target as HTMLInputElement).value;
    source.filter = filterValue.trim().toLowerCase();
    if (source.paginator) {
      source.paginator.firstPage();
    }
  }
}
