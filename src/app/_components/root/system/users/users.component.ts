import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Operator} from '../../../../_services/admin-area/admin-area.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AuthAdapterService} from '../../../../_services/auth-adapter/auth-adapter.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['AuthId', 'Name', 'PhoneNumber', 'Email', 'AdditionalData', 'Action'];
  dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, private auth: AuthAdapterService) {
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
        this.sort.direction = 'asc';
        this.sort.active = 'AuthId';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getUsers() {
    this.message = 'Getting Users...';
    this.admin.getSystemOperators().then(resolve => {
      this.admin.SYSTEM_USERS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
      this.sort.direction = 'asc';
      this.sort.active = 'AuthId';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  addUser() {
    const dialog = this.app.dialogue('SystemOperator', 'add_circle',
      'Create System User', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewUser = {
          Name: dialog.componentInstance.SystemOperator.get('Name').value,
          Email: dialog.componentInstance.SystemOperator.get('Email').value,
          PhoneNumber: dialog.componentInstance.SystemOperator.get('Phone').value,
          Password: dialog.componentInstance.SystemOperator.get('Password').value,
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
        };
        this.admin.createSystemOperators(NewUser).then(resolve => {
          this.admin.SYSTEM_USERS_DATA.push(resolve);
          this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
          this.sort.direction = 'asc';
          this.sort.active = 'AuthId';
          this.dataSource.sort = this.sort;
          this.message = null;
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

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
  getRoles(Operator: Operator) {
    this.auth.getRoles().then(allRoles => {
      allRoles.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return 1;
        }
        if (a.RoleId < b.RoleId) {
          return -1;
        }
      });
      this.auth.getAuthIdRoles(Operator.AuthId).then(activeRoles => {
        activeRoles.sort((a, b) => {
          if (a.RoleId > b.RoleId) {
            return 1;
          }
          if (a.RoleId < b.RoleId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityRoles', 'rule_folder',
          'Roles', ' Auth ID: ' + Operator.AuthId, null, {
            edit: false,
            width: '60%',
            height: '80%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: Operator.AuthId
          });
        dialog.afterOpened().subscribe(() => {
          let availableRoles = [];
          Object.assign(availableRoles, allRoles);
          activeRoles.forEach(active => {
            availableRoles.forEach((role, i) => {
              if (role.RoleId === active.RoleId) {
                active['OriginalEnabled'] = role.Enabled;
                availableRoles.splice(i, 1);
              }
            });
          });
          availableRoles.sort((a, b) => {
            if (a.RoleId > b.RoleId) {
              return 1;
            }
            if (a.RoleId < b.RoleId) {
              return -1;
            }
          });
          dialog.componentInstance.AllRoles = allRoles;
          dialog.componentInstance.AvailableRoles = availableRoles;
          dialog.componentInstance.ActiveRoles = activeRoles;
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    });
  }

  getPermissions(Operator: Operator) {
    this.auth.getPermissions().then(allPermissions => {
      allPermissions.sort((a, b) => {
        if (a.PermissionId > b.PermissionId) {
          return 1;
        }
        if (a.PermissionId < b.PermissionId) {
          return -1;
        }
      });
      this.auth.getAuthIdPermissions(Operator.AuthId).then(activePermissions => {
        activePermissions.sort((a, b) => {
          if (a.PermissionId > b.PermissionId) {
            return 1;
          }
          if (a.PermissionId < b.PermissionId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityPermissions', 'admin_panel_settings',
          'Permissions', ' Auth ID: ' + Operator.AuthId, null, {
            edit: false,
            width: '60%',
            height: '80%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: Operator.AuthId
          });
        dialog.afterOpened().subscribe(() => {
          let availablePermissions = [];
          Object.assign(availablePermissions, allPermissions);
          activePermissions.forEach(active => {
            availablePermissions.forEach((permission, i) => {
              if (permission.PermissionId === active.PermissionId) {
                active['OriginalEnabled'] = permission.Enabled;
                availablePermissions.splice(i, 1);
              }
            });
          });
          availablePermissions.sort((a, b) => {
            if (a.PermissionId > b.PermissionId) {
              return 1;
            }
            if (a.PermissionId < b.PermissionId) {
              return -1;
            }
          });
          dialog.componentInstance.AllPermissions = allPermissions;
          dialog.componentInstance.AvailablePermissions = availablePermissions;
          dialog.componentInstance.ActivePermissions = activePermissions;
        });
      }).catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
    });
  }

  resetOperatorPassword(Operator: Operator) {
    const dialog = this.app.dialogue('SubmitWarn', 'password',
      'Reset password to System User ' + Operator.AuthId + ' (' + Operator.Name + ') ?', null, null, {Submit: 'Reset password'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.resetOperatorPassword(Operator.AuthId).then(result => {
          this.app.say('accent', 'Password reset ' + result);
        }).catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        });
      }
    });
  }

  userChangeActivity(Operator: Operator) {
    const enabled = Operator.Enabled;
    this.admin.operatorChangeActivity(Operator.AuthId).then(resolve => {
      Operator.Enabled = resolve.Enabled;
    }).catch(reject => {
      Operator.Enabled = enabled;
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

//
}
