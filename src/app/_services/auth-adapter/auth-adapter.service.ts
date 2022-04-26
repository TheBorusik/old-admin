import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {Command} from '../web-socket/socket-model';
import {AppService} from '../app/app.service';

export interface PermissionTree {
  Type: string;
  PermissionId?: number;
  CatalogId?: number;
  ParentId?: number;
  Name: string;
  Description: string;
  StrId?: string;
  PermissionSettings?: { Type: string, ConfirmationRequired: boolean };
  PermissionTree: PermissionTree[];
}

export interface PermissionCatalog {
  CatalogId: number;
  ParentId: number;
  Name: string;
  Description: string;
}

export interface Permission {
  PermissionId: number;
  CatalogId: number;
  Name: string;
  Description: string;
  StrId: string;
  Action: 'Unknown' | 'Allow' | 'Deny';
  PermissionSettings: {
    Type: 'Unknown' | 'Api' | 'UI',
    ConfirmationRequired: boolean
  };
  OriginalEnabled?: any;
}

export interface Role {
  RoleId: number;
  Name: string;
  Description: string;
  SessionSettings: {
    TTL: string,
    AutoProlongation: boolean,
    ManualProlongation: boolean,
    EncryptionRequired: boolean,
    ReAuthEnable: boolean
  };
  SessionData: object;
  Permissions: Permission[];
  OriginalEnabled?: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthAdapterService {
  PermissionTree: PermissionTree[];
  Roles: Role[];

  constructor(private ws: WebSocketService, private app: AppService) {
  }

  // Сброс кэша сервера
  resetCache(AuthId?: number): void {
    this.ws.Command(Command.AuthsResetCache, {AuthId}).then(() => {
      this.app.say('accent', 'Auths Cache Cleared');
    }).catch();
  }

  // Получение следующего доступного идентификатора для права
  getId(): Promise<number> {
    return new Promise<number>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetPermissionId, {})
        .then(result => resolve(result.Id))
        .catch(error => reject(error));
    });
  }

  // Получить дерево прав доступа
  getPermissionTree(): Promise<PermissionTree[]> {
    return new Promise<PermissionTree[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetPermissionTree, {})
        .then(result => resolve(result.PermissionTree))
        .catch(error => reject(error));
    });
  }

  // Получение списка каталогов
  getPermissionCatalogs(): Promise<PermissionCatalog[]> {
    return new Promise<PermissionCatalog[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetPermissionCatalogs, {})
        .then(result => resolve(result.Catalogs))
        .catch(error => reject(error));
    });
  }

  // Получение списка прав
  getPermissions(): Promise<Permission[]> {
    return new Promise<Permission[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetPermissions, {})
        .then(result => resolve(result.Permissions))
        .catch(error => reject(error));
    });
  }

  // Получение списка прав пользователя
  getAuthIdPermissions(AuthId: number): Promise<Permission[]> {
    return new Promise<Permission[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetAuthIdPermissions, {AuthId})
        .then(result => resolve(result.Permissions))
        .catch(error => reject(error));
    });
  }

  // Получение списка ролей пользователя
  getAuthIdRoles(AuthId: number): Promise<Role[]> {
    return new Promise<Role[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetAuthIdRoles, {AuthId})
        .then(result => resolve(result.Roles))
        .catch(error => reject(error));
    });
  }

  // Получение списка всех ролей
  getRoles(): Promise<Role[]> {
    return new Promise<Role[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetRoles, {})
        .then(result => resolve(result.Roles))
        .catch(error => reject(error));
    });
  }

  // Получение списка прав роли
  getRolePermissions(RoleId: number): Promise<Permission[]> {
    return new Promise<Permission[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetRolePermissions, {RoleId})
        .then(result => resolve(result.Permissions))
        .catch(error => reject(error));
    });
  }

  // Добавление или изменение каталога
  upsertCatalog(CatalogId: number, Name: string, Description: string, ParentId?: number): Promise<any> {
    return new Promise<Permission[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsUpsertPermissionCatalog, {CatalogId, Name, Description, ParentId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Удаление каталога
  removeCatalog(CatalogId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemovePermissionCatalog, {CatalogId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Добавление или изменение права
  upsertPermission(PermissionId: number, StrId: string, Name: string, Description: string, PermissionSettings: { Type: any; ConfirmationRequired?: any; }, CatalogId?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsUpsertPermission, {PermissionId, StrId, Name, Description, PermissionSettings, CatalogId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Удаление права
  removePermission(PermissionId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemovePermission, {PermissionId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Добавление или изменение роли
  upsertRole(RoleId: number, Name: string, Description: string, SessionSettings: { TTL: string; AutoProlongation: boolean; ManualProlongation: boolean; EncryptionRequired: boolean; ReAuthEnable: boolean; }, SessionData: object): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsUpsertRole, {RoleId, Name, Description, SessionSettings, SessionData})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Добавление разрешающего права к роли
  assignPermissionsToRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsAssignPermissionsToRole, {RoleId, PermissionIds})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Добавление запрещающего права к роли
  denyPermissionsForRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsDenyPermissionsForRole, {RoleId, PermissionIds})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Удаление роли
  removeRole(RoleId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemoveRole, {RoleId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // удаление права у роли
  removePermissionsFromRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemovePermissionsFromRole, {RoleId, PermissionIds})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Добавление роли к пользователю
  addRolesToAuthId(AuthId: number, RoleIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsAddRolesToAuthId, {RoleIds, AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Удаление роли у пользователя
  removeRolesFromAuthId(AuthId: number, RoleIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemoveRolesFromAuthId, {RoleIds, AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Добавление разрешающего права к пользователю
  assignPermissionsToAuthId(AuthId: number, PermissionIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsAssignPermissionsToAuthId, {PermissionIds, AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Удаление права у пользователя
  removePermissionsFromAuthId(AuthId: number, PermissionIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsRemovePermissionsFromAuthId, {PermissionIds, AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

}
