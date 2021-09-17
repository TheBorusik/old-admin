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
  displayedColumns: string[] = ['AuthId', 'Name', 'PhoneNumber', 'Email', 'Action'];
  dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, public admin: AdminAreaService, public auth: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'users';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.app.navigate('home/system/users');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getUsers();
        this.sort.direction = 'desc';
        this.sort.active = 'AuthId';
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getUsers(): void {
    this.message = 'Getting Users...';
    this.admin.getSystemOperators().then(resolve => {
      resolve.forEach(item => {
        if (!item.AdditionalData) {
          item.AdditionalData = JSON.stringify({}, null, 2);
        } else {
          item.AdditionalData = JSON.stringify(item.AdditionalData, null, 2);
        }
        item.Created = new Date(item.Created).toLocaleString('RU');
        item.Updated = new Date(item.Updated).toLocaleString('RU');
      });
      this.admin.SYSTEM_USERS_DATA = resolve;
      this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
      this.sort.direction = 'desc';
      this.sort.active = 'AuthId';
      this.dataSource.sort = this.sort;
      this.message = null;
    }).catch(reject => {
      this.message = reject;
    });
  }

  addUser(SystemOperator?): void {
    this.auth.getRoles().then(allRoles => {
      allRoles.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return 1;
        }
        if (a.RoleId < b.RoleId) {
          return -1;
        }
      });
      const dialog = this.app.dialogue('SystemOperator', 'add_circle',
        'Create System User', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.AllRoles = allRoles;
        if (SystemOperator) {
          SystemOperator.AdditionalData = JSON.parse(SystemOperator.AdditionalData);
          dialog.componentInstance.SystemOperator.get('Name').setValue(SystemOperator.Name);
          dialog.componentInstance.SystemOperator.get('Email').setValue(SystemOperator.Email);
          dialog.componentInstance.SystemOperator.get('IgnoreGrantOptions').setValue(SystemOperator.AdditionalData.IgnoreGrantOptions);
          dialog.componentInstance.SystemOperator.get('IgnoreOwner').setValue(SystemOperator.AdditionalData.IgnoreOwner);
          if (SystemOperator.PhoneNumber) {
            dialog.componentInstance.tfa = true;
            dialog.componentInstance.Validator(dialog.componentInstance.SystemOperator, 'Phone', true, SystemOperator.PhoneNumber);
          }
          delete SystemOperator.AdditionalData.IgnoreGrantOptions;
          delete SystemOperator.AdditionalData.IgnoreOwner;
          dialog.componentInstance.AdditionalData = JSON.stringify(SystemOperator.AdditionalData, null, 2);
        }
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewSystemOperator = {
            Name: dialog.componentInstance.SystemOperator.get('Name').value,
            Email: dialog.componentInstance.SystemOperator.get('Email').value,
            PhoneNumber: dialog.componentInstance.tfa ? dialog.componentInstance.SystemOperator.get('Phone').value : null,
            Password: dialog.componentInstance.SystemOperator.get('Password').value,
            RoleId: dialog.componentInstance.SystemOperator.get('RoleId').value,
            AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
          };
          NewSystemOperator.AdditionalData.IgnoreGrantOptions = dialog.componentInstance.SystemOperator.get('IgnoreGrantOptions').value;
          NewSystemOperator.AdditionalData.IgnoreOwner = dialog.componentInstance.SystemOperator.get('IgnoreOwner').value;
          this.admin.createSystemOperators(NewSystemOperator).then(resolve => {
            if (!resolve.AdditionalData) {
              resolve.AdditionalData = JSON.stringify({}, null, 2);
            } else {
              resolve.AdditionalData = JSON.stringify(resolve.AdditionalData, null, 2);
            }
            resolve.Created = new Date(resolve.Created).toLocaleString('RU');
            resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
            this.admin.SYSTEM_USERS_DATA.push(resolve);
            this.dataSource = new MatTableDataSource<Operator>(this.admin.SYSTEM_USERS_DATA);
            this.sort.direction = 'desc';
            this.sort.active = 'AuthId';
            this.dataSource.sort = this.sort;
            this.message = null;
          }).catch(() => {
            NewSystemOperator.AdditionalData = JSON.stringify(NewSystemOperator.AdditionalData, null, 2);
            this.addUser(NewSystemOperator);
          });
        }
      });
    });
  }

  updateUser(SystemOperator): void {
    const dialog = this.app.dialogue('SystemOperator', 'border_color',
      'Edit User', null, null, {
        edit: true,
        width: '40%',
        Submit: 'Save'
      });
    dialog.afterOpened().subscribe(() => {
      SystemOperator.AdditionalData = JSON.parse(SystemOperator.AdditionalData);
      dialog.componentInstance.SystemOperator.get('Name').setValue(SystemOperator.Name);
      dialog.componentInstance.SystemOperator.get('Email').setValue(SystemOperator.Email);
      dialog.componentInstance.SystemOperator.get('Email').disable();
      dialog.componentInstance.SystemOperator.get('IgnoreGrantOptions').setValue(SystemOperator.AdditionalData.IgnoreGrantOptions);
      dialog.componentInstance.SystemOperator.get('IgnoreOwner').setValue(SystemOperator.AdditionalData.IgnoreOwner);
      if (SystemOperator.PhoneNumber) {
        dialog.componentInstance.tfa = true;
        dialog.componentInstance.Validator(dialog.componentInstance.SystemOperator, 'Phone', true, SystemOperator.PhoneNumber);
      }
      delete SystemOperator.AdditionalData.IgnoreGrantOptions;
      delete SystemOperator.AdditionalData.IgnoreOwner;
      dialog.componentInstance.AdditionalData = JSON.stringify(SystemOperator.AdditionalData, null, 2);
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const UpdateSystemOperator = {
          AuthId: SystemOperator.AuthId,
          Name: dialog.componentInstance.SystemOperator.get('Name').value,
          Email: dialog.componentInstance.SystemOperator.get('Email').value,
          PhoneNumber: dialog.componentInstance.tfa ? dialog.componentInstance.SystemOperator.get('Phone').value : '',
          AdditionalData: JSON.parse(dialog.componentInstance.AdditionalData)
        };
        UpdateSystemOperator.AdditionalData.IgnoreGrantOptions = dialog.componentInstance.SystemOperator.get('IgnoreGrantOptions').value;
        UpdateSystemOperator.AdditionalData.IgnoreOwner = dialog.componentInstance.SystemOperator.get('IgnoreOwner').value;
        this.admin.systemOperatorsUpdate(UpdateSystemOperator).then(resolve => {
          console.log(resolve);
          resolve.Created = new Date(resolve.Created).toLocaleString('RU');
          resolve.Updated = new Date(resolve.Updated).toLocaleString('RU');
          resolve.AdditionalData = JSON.stringify(resolve.AdditionalData ? resolve.AdditionalData : {}, null, 2);
          Object.assign(SystemOperator, resolve);
        }).catch(() => {
          UpdateSystemOperator.AdditionalData = JSON.stringify(UpdateSystemOperator.AdditionalData, null, 2);
          this.updateUser(UpdateSystemOperator);
        });
      } else {
        SystemOperator.AdditionalData.IgnoreGrantOptions = dialog.componentInstance.SystemOperator.get('IgnoreGrantOptions').value;
        SystemOperator.AdditionalData.IgnoreOwner = dialog.componentInstance.SystemOperator.get('IgnoreOwner').value;
        SystemOperator.AdditionalData = JSON.stringify(SystemOperator.AdditionalData, null, 2);
      }
    });
  }

  getRoles(operator: Operator): void {
    this.auth.getRoles().then(allRoles => {
      allRoles.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return 1;
        }
        if (a.RoleId < b.RoleId) {
          return -1;
        }
      });
      this.auth.getAuthIdRoles(operator.AuthId).then(activeRoles => {
        activeRoles.sort((a, b) => {
          if (a.RoleId > b.RoleId) {
            return 1;
          }
          if (a.RoleId < b.RoleId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityRoles', 'rule_folder',
          'Roles', ' Auth ID: ' + operator.AuthId, null, {
            edit: false,
            width: '60%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: operator.AuthId
          });
        dialog.afterOpened().subscribe(() => {
          const availableRoles = [];
          Object.assign(availableRoles, allRoles);
          activeRoles.forEach(active => {
            availableRoles.forEach((role, i) => {
              if (role.RoleId === active.RoleId) {
                active.OriginalEnabled = role.Enabled;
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

  getPermissions(operator: Operator): void {
    this.auth.getPermissions().then(allPermissions => {
      allPermissions.sort((a, b) => {
        if (a.PermissionId > b.PermissionId) {
          return 1;
        }
        if (a.PermissionId < b.PermissionId) {
          return -1;
        }
      });
      this.auth.getAuthIdPermissions(operator.AuthId).then(activePermissions => {
        activePermissions.sort((a, b) => {
          if (a.PermissionId > b.PermissionId) {
            return 1;
          }
          if (a.PermissionId < b.PermissionId) {
            return -1;
          }
        });
        const dialog = this.app.dialogue('EntityPermissions', 'admin_panel_settings',
          'Permissions', ' Auth ID: ' + operator.AuthId, null, {
            edit: false,
            width: '60%',
            disableClose: false,
            Submit: 'Confirm',
            AuthId: operator.AuthId
          });
        dialog.afterOpened().subscribe(() => {
          const availablePermissions = [];
          Object.assign(availablePermissions, allPermissions);
          activePermissions.forEach(active => {
            availablePermissions.forEach((permission, i) => {
              if (permission.PermissionId === active.PermissionId) {
                active.OriginalEnabled = permission.Enabled;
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

  resetOperatorPassword(operator: Operator): void {
    const dialog = this.app.dialogue('SubmitWarn', 'password',
      'Reset password to System User ' + operator.AuthId + ' (' + operator.Name + ') ?', null, null, {Submit: 'Reset password'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.admin.systemOperatorsResetPassword(operator.AuthId).then(result => {
          this.app.say('accent', 'Password reset ' + result);
        }).catch(() => {
        });
      }
    });
  }

  userChangeActivity(operator: Operator): void {
    const enabled = operator.Enabled;
    this.admin.systemOperatorChangeActivity(operator.AuthId).then(resolve => {
      operator.Enabled = resolve.Enabled;
    }).catch(() => {
      operator.Enabled = enabled;
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

//
}
