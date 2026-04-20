import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, Sort} from '@angular/material/sort';
import {AdapterHealth} from '../../../../_services/observer/observer.service';

@Component({
  selector: 'app-file-bindings',
  templateUrl: './file-bindings.component.html',
  styleUrls: ['./file-bindings.component.scss']
})
export class FileBindingsComponent implements AfterViewInit {
  Owners: { Name: string, Description: string }[] = [];
  Bindings: any[] = [];
  columns: string[] = ['Id', 'StoreId', 'FileName', 'FileType', 'Description', 'Author', 'Owner', 'Action'];
  dataSource = new MatTableDataSource<any>([]);
  SelectOwner: { Name: string, Description: string };

  paginator: MatPaginator;
  pageIndex: number = 0;
  pageSize: number;

  message: string;

  @ViewChild(MatSort) sort: MatSort;

  constructor(public app: AppService, public admin: AdminAreaService) {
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
        this.pageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  setPage(event) {
    this.app.setStorage('FileBindingsPageSize', event.pageSize);
  }

  sortData(sort: Sort) {
    this.sort.active = sort.active;
    this.sort.direction = sort.direction;
    this.dataSource.sort = this.sort;
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/file_bindings');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getOwners();
        clearInterval(interval);
      }
    }, 100);
  }

  getOwners() {
    this.admin.getBindingOwners()
      .then(result => {
        this.Owners = result;
        this.SelectOwner = this.Owners[0];
        this.message = null;
      });
  }

  getBindings(More: boolean, Count: number) {
    let StartId = undefined;
    if (More) {
      if (this.Bindings.length > 0) {
        StartId = this.Bindings[this.Bindings.length - 1].Id;
      }
    } else {
      this.pageIndex = 0;
    }
    this.admin.getFileBindings(this.SelectOwner.Name, StartId, Count)
      .then(result => {
        result.Models.forEach(item => {

        });
        if (More && result.Models.length <= 0) {
          this.app.say('accent', 'No more entries');
          this.message = null;
        } else {
          if (More) {
            this.Bindings = this.Bindings.concat(result.Models);
          } else {
            this.Bindings = result.Models;
            this.paginator?.firstPage();
          }
          this.dataSource = new MatTableDataSource<any>(this.Bindings);
          this.dataSource.paginator = this.paginator;
          this.message = null;
        }
      })
      .catch();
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
        if (files.length > 0) {
          this.admin.registerUploadFile(files[0].name)
            .then(storeId => {
              this.admin.sendFile(storeId, files)
                .then(() => {
                  const File = {
                    StoreId: storeId,
                    FileName: files[0].name
                  };
                  this.admin.updateFileBinding(FileBinding.Id, File)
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

  deleteBinding(FileBinding) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete File Binding "' + FileBinding.Id + ' (' + FileBinding.FileName + ')" ?',
      null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.deleteFileBinding(FileBinding.Id).then(() => {
          this.Bindings.forEach((item, i) => {
            if (item === FileBinding) {
              this.Bindings.splice(i, 1);
              this.dataSource = new MatTableDataSource<AdapterHealth>(this.Bindings);
              this.dataSource.sort = this.sort;
            }
          });
        }).catch(() => {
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
