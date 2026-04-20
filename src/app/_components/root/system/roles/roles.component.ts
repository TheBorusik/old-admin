import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {AuthAdapterService, Permission, PermissionCatalog, Role} from '../../../../_services/auth-adapter/auth-adapter.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatAccordion} from '@angular/material/expansion';

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit, AfterViewInit {
  dataSource = new MatTableDataSource<Role>(this.authAdapter.Roles);
  timeStamps = [
    '00:01:00',
    '00:05:00',
    '00:10:00',
    '00:30:00',
    '01:00:00',
    '23:59:59',
  ];
  @ViewChild(MatAccordion) accordion: MatAccordion;
  message: string;

  constructor(public app: AppService, public authAdapter: AuthAdapterService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'roles';
  }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.app.navigate('home/system/roles');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getRoles();
        clearInterval(interval);
      }
    }, 100);
  }

  getRoles() {
    this.message = 'Getting Roles...';
    this.authAdapter.getRoles().then(resolve => {
      resolve.sort((a, b) => {
        if (a.RoleId > b.RoleId) {
          return -1;
        }
        if (a.RoleId < b.RoleId) {
          return 1;
        }
      });
      this.authAdapter.Roles = resolve;
      // this.authAdapter.Roles.forEach(Role => {
      //   this.getRolePermission(Role);
      //
      // });
      this.dataSource.data = this.authAdapter.Roles;
      this.message = null;
    });
  }

  getRolePermission(Role: Role) {
    this.authAdapter.getRolePermissions(Role.RoleId).then(result => {
      if (result.length > 0) {
        result.sort((a, b) => {
          if (a.PermissionId > b.PermissionId) {
            return -1;
          }
          if (a.PermissionId < b.PermissionId) {
            return 1;
          }
        });
        Role.Permissions = result;
      } else {
        Role.Permissions = null;
      }
      // this.dataSource.data = this.authAdapter.Roles;
    });
  }

  addRole() {
    this.authAdapter.getId().then(RoleId => {
      const dialog = this.app.dialogue('InputRequestTow', 'create_new_folder', 'Add New Role', 'Id ' + RoleId, null,
        {InputOne: 'Name', InputTow: 'Description'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
          const SessionSettings = {
            TTL: '00:01:00',
            AutoProlongation: false,
            ManualProlongation: false,
            EncryptionRequired: false,
            ReAuthEnable: false
          };
          const SessionData = {};
          this.authAdapter.upsertRole(RoleId, Name, Description ? Description : '- - -', SessionSettings, SessionData).then(() => {
            this.getRoles();
          });
        }
      });
    });
  }

  updateRole(Role: Role, Event?, Type?) {
    let Name = Role.Name;
    let Description = Role.Description;
    if (Type === 'Name') {
      Name = Event;
    }
    if (Type === 'Description') {
      Description = Event;
    }
    this.authAdapter.upsertRole(Role.RoleId, Name, Description, Role.SessionSettings, Role.SessionData).then(() => {
      this.app.log('bold', 'Role Updated');
    });
  }

  showContext(role: Role, title?: string, subtitle?: string) {
    const dialog = this.app.dialogue('EditCodeMirror', 'rule_folder',
      title, 'Session Data', null, {
        CodeMirror: JSON.stringify(role.SessionData, null, 2),
        width: '70%',
        height: '70%',
        Submit: 'Save Data'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const SessionData = dialog.componentInstance.codeEditor;
        this.app.prettyJson(SessionData).then(() => {
          role.SessionData = JSON.parse(SessionData);
          this.updateRole(role);
        }).catch(reject => {
          this.showContext(dialog.componentInstance.codeEditor, title, subtitle);
          this.app.say('warn', reject.name + ': ' + reject.message, 30, null, null, 'OK');
        });
      }
    });
  }

  addNewPermission(Role: Role, Catalog?: PermissionCatalog) {
    this.authAdapter.getId().then(PermissionId => {
      const dialog = this.app.dialogue('InputRequestTow', 'add_task', 'Add New Permission', 'Id ' + PermissionId, null,
        {InputOne: 'Name', InputTow: 'Description'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const StrId = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Name = dialog.componentInstance.InputRequestTow.get('InputOne').value;
          const Description = dialog.componentInstance.InputRequestTow.get('InputTow').value;
          const PermissionSettings = {Type: 'Unknown'};
          this.authAdapter.upsertPermission(PermissionId, StrId, Name, Description, PermissionSettings, Catalog ? Catalog.CatalogId : null).then(() => {
            this.authAdapter.assignPermissionsToRole(Role.RoleId, [PermissionId]).then(() => {
              this.getRolePermission(Role);
            });
          });
        }
      });
    });
  }

  assignPermission(Role: Role) {
    this.authAdapter.getPermissions().then(resolve => {
      resolve.forEach(item => {
        item['Selected'] = false;
        if (Role.Permissions) {
          Role.Permissions.forEach(permission => {
            if (permission.PermissionId === item.PermissionId) {
              item['Disabled'] = true;
              item['Selected'] = true;
            }
          });
        }
      });
      0;
      resolve.sort((a, b) => {
        if (a.PermissionId > b.PermissionId) {
          return -1;
        }
        if (a.PermissionId < b.PermissionId) {
          return 1;
        }
      });
      const dialog = this.app.dialogue('Permissions', 'create_new_folder', 'Add Permission To Role', 'Id ' + Role.RoleId, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
      dialog.componentInstance.Permissions = resolve;
      dialog.componentInstance.permissionDataSource = new MatTableDataSource<Permission>(resolve);
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const PermissionIds = dialog.componentInstance.PermissionIds;
          this.authAdapter.assignPermissionsToRole(Role.RoleId, PermissionIds).then(() => {
            this.getRolePermission(Role);
          });
        }
      });
    });
  }

  removePermission(Role: Role, Permission: Permission) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Remove Permission Id ' + Permission.PermissionId + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.removePermissionsFromRole(Role.RoleId, [Permission.PermissionId]).then(resolve => {
          if (resolve === 'Success') {
            this.getRolePermission(Role);
          }
        });
      }
    });
  }

  enableDisablePermission(Role: Role, Permission: Permission) {
    if (Permission.Action === 'Allow') {
      this.authAdapter.denyPermissionsForRole(Role.RoleId, [Permission.PermissionId]).then(() => {
        this.getRolePermission(Role);
      });
    } else {
      this.authAdapter.assignPermissionsToRole(Role.RoleId, [Permission.PermissionId]).then(() => {
        this.getRolePermission(Role);
      });
    }
  }

  deleteRole(RoleId: number) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Role Id ' + RoleId + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.authAdapter.removeRole(RoleId).then(resolve => {
          if (resolve === 'Success') {
            this.getRoles();
          }
        });
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}
