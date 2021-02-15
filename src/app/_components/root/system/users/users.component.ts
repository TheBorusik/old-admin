import {AfterViewInit, Component, OnInit} from '@angular/core';
// import {MatTableDataSource} from '@angular/material/table';
// import {AdminAreaService, Auth} from '../../../../_services/admin-area/admin-area.service';
// import {MatSort} from '@angular/material/sort';
// import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, AfterViewInit {
//   displayedColumns: string[] = ['AuthId', 'Name', 'EcomAllowed', 'HybridAllowed', 'Created', 'Updated', 'AdditionalData', 'Action'];
//   dataSource = new MatTableDataSource<Auth>(this.admin.SYSTEM_USERS_DATA);
//   @ViewChild(MatSort, {static: true}) sort: MatSort;
//
//   message: string;
//
//   constructor(public app: AppService, public admin: AdminAreaService) {
//     this.app.MenuActive = 'system';
//     this.app.MenuActiveItem = 'users';
//   }
//
  ngOnInit(): void {
  }

//
  ngAfterViewInit() {
    // this.app.navigate('home/system/users');
    // const interval = setInterval(() => {
    //   if (this.app.Authorized) {
    //     this.getUsers();
    //     this.sort.direction = 'asc';
    //     this.sort.active = 'AuthId';
    //     this.dataSource.sort = this.sort;
    //     clearInterval(interval);
    //   }
    // }, 100);
  }

//
//   getUsers() {
//     this.message = 'Getting Users...';
//     this.admin.getUsers().then(resolve => {
//       resolve.forEach(user => {
//         user.Created = new Date(user.Created).toLocaleString();
//         user.Updated = new Date(user.Updated).toLocaleString();
//         user.AdditionalData = JSON.stringify(user.AdditionalData, null, 2);
//       });
//       this.admin.SYSTEM_USERS_DATA = resolve;
//       this.dataSource = new MatTableDataSource<Auth>(this.admin.SYSTEM_USERS_DATA);
//       this.sort.direction = 'asc';
//       this.sort.active = 'AuthId';
//       this.dataSource.sort = this.sort;
//       this.message = null;
//     }).catch(reject => {
//       this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
//     });
//   }
//
//   addUser() {
//     const dialog = this.app.dialogue('User', 'add_circle',
//       'Create User', null, null, {
//         edit: false,
//         width: '40%',
//         Submit: 'Create'
//       });
//     dialog.afterClosed().subscribe(() => {
//       if (dialog.componentInstance.Submit) {
//         const NewUser = {
//           Name: dialog.componentInstance.User.get('Name').value,
//           AuthId: dialog.componentInstance.User.get('AuthId').value,
//           MercId: dialog.componentInstance.User.get('MercId').value,
//           EcomAllowed: dialog.componentInstance.User.get('EcomAllowed').value,
//           HybridAllowed: dialog.componentInstance.User.get('HybridAllowed').value,
//           AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue())
//         } as Auth;
//         this.admin.createAuth(NewUser).then(resolve => {
//           resolve.Created = new Date(resolve.Created).toLocaleString();
//           resolve.Updated = new Date(resolve.Updated).toLocaleString();
//           resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
//           this.admin.SYSTEM_USERS_DATA.push(resolve);
//           this.dataSource = new MatTableDataSource<Auth>(this.admin.SYSTEM_USERS_DATA);
//           this.sort.direction = 'asc';
//           this.sort.active = 'AuthId';
//           this.dataSource.sort = this.sort;
//           this.message = null;
//         }).catch(reject => {
//           this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
//         });
//       }
//     });
//   }
//
//   updateUser(user: Auth) {
//     const dialog = this.app.dialogue('User', 'border_color',
//       'Edit User', null, null, {
//         edit: false,
//         width: '40%',
//         Submit: 'Save'
//       });
//     dialog.afterOpened().subscribe(() => {
//       dialog.componentInstance.User.get('Name').setValue(user.Name);
//       dialog.componentInstance.User.get('AuthId').setValue(user.AuthId);
//       dialog.componentInstance.User.get('MercId').setValue(user.MercId);
//       dialog.componentInstance.User.get('EcomAllowed').setValue(user.EcomAllowed);
//       dialog.componentInstance.User.get('HybridAllowed').setValue(user.HybridAllowed);
//       dialog.componentInstance.AdditionalData.codeMirror.setValue(user.AdditionalData.toString());
//     });
//     dialog.afterClosed().subscribe(() => {
//       if (dialog.componentInstance.Submit) {
//         const updateUser = {
//           AuthId: user.AuthId,
//           Name: dialog.componentInstance.User.get('Name').value,
//           MercId: dialog.componentInstance.User.get('MercId').value,
//           EcomAllowed: dialog.componentInstance.User.get('EcomAllowed').value,
//           HybridAllowed: dialog.componentInstance.User.get('HybridAllowed').value,
//           AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData.codeMirror.getValue()),
//         } as Auth;
//         this.admin.updateAuth(updateUser).then(resolve => {
//           resolve.Created = new Date(resolve.Created).toLocaleString();
//           resolve.Updated = new Date(resolve.Updated).toLocaleString();
//           resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
//           this.admin.SYSTEM_USERS_DATA.forEach(item => {
//             if (user.AuthId === item.AuthId) {
//               Object.assign(item, resolve);
//             }
//           });
//           this.message = null;
//         }).catch(reject => {
//           this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
//           this.updateUser(updateUser);
//         });
//       }
//     });
//   }
//
//   blockUsers(User: Auth) {
//     const enabled = User.Enabled;
//     this.admin.authChangeActivity(User.AuthId).then(resolve => {
//       User.Enabled = resolve.Enabled;
//     }).catch(reject => {
//       User.Enabled = enabled;
//       this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
//     });
//   }
//
//   applyFilter(event: Event) {
//     const filterValue = (event.target as HTMLInputElement).value;
//     this.dataSource.filter = filterValue.trim().toLowerCase();
//     if (this.dataSource.paginator) {
//       this.dataSource.paginator.firstPage();
//     }
//   }
//
}
