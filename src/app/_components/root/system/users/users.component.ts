import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {AdminAreaService, User} from '../../../../_services/admin-area/admin-area.service';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {AdapterInfoService} from '../../../../_services/adapter-info/adapter-info.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['AuthId', 'MercId', 'EcomAllowed', 'HybridAllowed', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<User>(this.admin.SYSTEM_USERS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private adapterInfo: AdapterInfoService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'users';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/users');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getUsers();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getUsers() {
    this.message = 'Getting Users...';
    this.adapterInfo.sendCommand('UsersManager', 'GetUsers', {}).then(resolve => {
      resolve.Result.Users.forEach(user => {
        user.AdditionalData = JSON.stringify(user.AdditionalData, null, 4);
      });
      this.admin.SYSTEM_USERS_DATA = resolve.Result.Users;
      this.dataSource = new MatTableDataSource<User>(this.admin.SYSTEM_USERS_DATA);
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = 'Error: ' + reject;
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
