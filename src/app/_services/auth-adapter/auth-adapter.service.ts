import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

export interface PermissionTree {
  Type: string,
  PermissionId?: number,
  CatalogId?: number,
  ParentId?: number,
  Name: string,
  Description: string,
  StrId?: string,
  PermissionSettings?: { Type: string },
  PermissionTree: PermissionTree[]
}

export interface PermissionCatalog {
  CatalogId: number,
  ParentId: number,
  Name: string,
  Description: string,
}

export interface Permission {
  PermissionId: number,
  CatalogId: number,
  Name: string,
  Description: string,
  StrId: string,
  Action: 'Unknown' | 'Allow' | 'Deny',
  PermissionSettings: {
    Type: 'Unknown' | 'Api' | 'UI'
  }
}

export interface Role {
  RoleId: number,
  Name: string,
  Description: string,
  SessionSettings: {
    TTL: string,
    AutoProlongation: boolean,
    ManualProlongation: boolean,
    EncryptionRequired: boolean,
    ReAuthEnable: boolean
  },
  SessionData: object,
  Permissions: Permission[]
}

@Injectable({
  providedIn: 'root'
})
export class AuthAdapterService {
  PermissionTree: PermissionTree[];
  Roles: Role[];

  constructor(private ws: WebSocketService) {
  }

  // Сброс кэша сервера
  resetCache(AuthId?: number) {
    const ResetCache = new Request();
    ResetCache.CorrelationId = 'ResetCache_' + ((Math.random() * (999)).toString());
    ResetCache.Payload.Type = 'AuthServer.ResetCache';
    ResetCache.Payload.Payload = {AuthId};
    this.ws.sendMessage(ResetCache, true);
    // return new Promise<number>(resolve => {
    //   const sub = this.ws.message.subscribe(result => {
    //     if (result.CorrelationId === ResetCache.CorrelationId) {
    //       if (result.Type === 'Response') {
    //         const {Payload: {Result, ResultCode}} = result;
    //         if (ResultCode === 'Success') {
    //           //
    //         }
    //       }
    //       sub.unsubscribe();
    //     }
    //   });
    // });
  }

  // Получение следующего доступного идентификатора для права
  getId(): Promise<number> {
    const GetPermissionId = new Request();
    GetPermissionId.CorrelationId = 'GetPermissionId_' + ((Math.random() * (999)).toString());
    GetPermissionId.Payload.Type = 'Auth.GetPermissionId';
    GetPermissionId.Payload.Payload = {};
    this.ws.sendMessage(GetPermissionId, true);
    return new Promise<number>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPermissionId.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Id);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить дерево прав доступа
  getPermissionTree(): Promise<PermissionTree[]> {
    const GetPermissionTree = new Request();
    GetPermissionTree.CorrelationId = 'GetPermissionTree_' + ((Math.random() * (999)).toString());
    GetPermissionTree.Payload.Type = 'Auth.GetPermissionTree';
    GetPermissionTree.Payload.Payload = {};
    this.ws.sendMessage(GetPermissionTree, true);
    return new Promise<PermissionTree[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPermissionTree.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.PermissionTree);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка каталогов
  getPermissionCatalogs(): Promise<PermissionCatalog[]> {
    const GetPermissionCatalogs = new Request();
    GetPermissionCatalogs.CorrelationId = 'GetPermissionCatalogs_' + ((Math.random() * (999)).toString());
    GetPermissionCatalogs.Payload.Type = 'Auth.GetPermissionCatalogs';
    GetPermissionCatalogs.Payload.Payload = {};
    this.ws.sendMessage(GetPermissionCatalogs, true);
    return new Promise<PermissionCatalog[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPermissionCatalogs.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Catalogs);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка прав
  getPermissions(): Promise<Permission[]> {
    const GetPermissions = new Request();
    GetPermissions.CorrelationId = 'GetPermissions_' + ((Math.random() * (999)).toString());
    GetPermissions.Payload.Type = 'Auth.GetPermissions';
    GetPermissions.Payload.Payload = {};
    this.ws.sendMessage(GetPermissions, true);
    return new Promise<Permission[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPermissions.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Permissions);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка прав пользователя
  getAuthIdPermissions(AuthId: number): Promise<Permission[]> {
    const GetAuthIdPermissions = new Request();
    GetAuthIdPermissions.CorrelationId = 'GetAuthIdPermissions_' + ((Math.random() * (999)).toString());
    GetAuthIdPermissions.Payload.Type = 'Auth.GetAuthIdPermissions';
    GetAuthIdPermissions.Payload.Payload = {AuthId};
    this.ws.sendMessage(GetAuthIdPermissions, true);
    return new Promise<Permission[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAuthIdPermissions.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Permissions);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка ролей пользователя
  getAuthIdRoles(AuthId: number): Promise<Role[]> {
    const GetAuthIdRoles = new Request();
    GetAuthIdRoles.CorrelationId = 'GetAuthIdRoles_' + ((Math.random() * (999)).toString());
    GetAuthIdRoles.Payload.Type = 'Auth.GetAuthIdRoles';
    GetAuthIdRoles.Payload.Payload = {AuthId};
    this.ws.sendMessage(GetAuthIdRoles, true);
    return new Promise<Role[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAuthIdRoles.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Roles);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка всех ролей
  getRoles(): Promise<Role[]> {
    const GetRoles = new Request();
    GetRoles.CorrelationId = 'GetRoles_' + ((Math.random() * (999)).toString());
    GetRoles.Payload.Type = 'Auth.GetRoles';
    GetRoles.Payload.Payload = {};
    this.ws.sendMessage(GetRoles, true);
    return new Promise<Role[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetRoles.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Roles);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получение списка прав роли
  getRolePermissions(RoleId): Promise<Permission[]> {
    const GetRolePermissions = new Request();
    GetRolePermissions.CorrelationId = 'GetRolePermissions_' + ((Math.random() * (999)).toString());
    GetRolePermissions.Payload.Type = 'Auth.GetRolePermissions';
    GetRolePermissions.Payload.Payload = {RoleId};
    this.ws.sendMessage(GetRolePermissions, true);
    return new Promise<Permission[]>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetRolePermissions.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Permissions);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление или изменение каталога
  upsertCatalog(CatalogId, Name, Description, ParentId?): Promise<any> {
    const UpsertCatalog = new Request();
    UpsertCatalog.CorrelationId = 'UpsertPermissionCatalog_' + ((Math.random() * (999)).toString());
    UpsertCatalog.Payload.Type = 'Auth.UpsertPermissionCatalog';
    UpsertCatalog.Payload.Payload = {
      CatalogId, Name, Description, ParentId
    };
    this.ws.sendMessage(UpsertCatalog, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpsertCatalog.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Result);
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удаление каталога
  removeCatalog(CatalogId): Promise<any> {
    const RemoveCatalog = new Request();
    RemoveCatalog.CorrelationId = 'RemovePermissionCatalog_' + ((Math.random() * (999)).toString());
    RemoveCatalog.Payload.Type = 'Auth.RemovePermissionCatalog';
    RemoveCatalog.Payload.Payload = {
      CatalogId
    };
    this.ws.sendMessage(RemoveCatalog, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemoveCatalog.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление или изменение права
  upsertPermission(PermissionId, StrId, Name, Description, PermissionSettings, CatalogId?): Promise<any> {
    const UpsertPermission = new Request();
    UpsertPermission.CorrelationId = 'UpsertPermission_' + ((Math.random() * (999)).toString());
    UpsertPermission.Payload.Type = 'Auth.UpsertPermission';
    UpsertPermission.Payload.Payload = {
      PermissionId, StrId, Name, Description, PermissionSettings, CatalogId
    };
    this.ws.sendMessage(UpsertPermission, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpsertPermission.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удаление права
  removePermission(PermissionId): Promise<any> {
    const RemovePermission = new Request();
    RemovePermission.CorrelationId = 'RemovePermission_' + ((Math.random() * (999)).toString());
    RemovePermission.Payload.Type = 'Auth.RemovePermission';
    RemovePermission.Payload.Payload = {
      PermissionId
    };
    this.ws.sendMessage(RemovePermission, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemovePermission.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление или изменение роли
  upsertRole(RoleId, Name, Description, SessionSettings, SessionData): Promise<any> {
    const UpsertRole = new Request();
    UpsertRole.CorrelationId = 'UpsertRole_' + ((Math.random() * (999)).toString());
    UpsertRole.Payload.Type = 'Auth.UpsertRole';
    UpsertRole.Payload.Payload = {
      RoleId, Name, Description, SessionSettings, SessionData
    };
    this.ws.sendMessage(UpsertRole, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpsertRole.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление разрешающего права к роли
  assignPermissionsToRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    const AssignPermissionsToRole = new Request();
    AssignPermissionsToRole.CorrelationId = 'AssignPermissionsToRole_' + ((Math.random() * (999)).toString());
    AssignPermissionsToRole.Payload.Type = 'Auth.AssignPermissionsToRole';
    AssignPermissionsToRole.Payload.Payload = {
      RoleId, PermissionIds
    };
    this.ws.sendMessage(AssignPermissionsToRole, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === AssignPermissionsToRole.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление запрещающего права к роли
  denyPermissionsForRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    const DenyPermissionsForRole = new Request();
    DenyPermissionsForRole.CorrelationId = 'DenyPermissionsForRole_' + ((Math.random() * (999)).toString());
    DenyPermissionsForRole.Payload.Type = 'Auth.DenyPermissionsForRole';
    DenyPermissionsForRole.Payload.Payload = {
      RoleId, PermissionIds
    };
    this.ws.sendMessage(DenyPermissionsForRole, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === DenyPermissionsForRole.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удаление роли
  removeRole(RoleId: number): Promise<any> {
    const RemoveRole = new Request();
    RemoveRole.CorrelationId = 'RemoveRole_' + ((Math.random() * (999)).toString());
    RemoveRole.Payload.Type = 'Auth.RemoveRole';
    RemoveRole.Payload.Payload = {
      RoleId
    };
    this.ws.sendMessage(RemoveRole, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemoveRole.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // удаление права у роли
  removePermissionsFromRole(RoleId: number, PermissionIds: number[]): Promise<any> {
    const RemovePermissionsFromRole = new Request();
    RemovePermissionsFromRole.CorrelationId = 'RemovePermissionsFromRole_' + ((Math.random() * (999)).toString());
    RemovePermissionsFromRole.Payload.Type = 'Auth.RemovePermissionsFromRole';
    RemovePermissionsFromRole.Payload.Payload = {
      RoleId, PermissionIds
    };
    this.ws.sendMessage(RemovePermissionsFromRole, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemovePermissionsFromRole.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление роли к пользователю
  addRolesToAuthId(AuthId: number, RoleIds: number[]): Promise<any> {
    const AddRolesToAuthId = new Request();
    AddRolesToAuthId.CorrelationId = 'AddRolesToAuthId_' + ((Math.random() * (999)).toString());
    AddRolesToAuthId.Payload.Type = 'Auth.AddRolesToAuthId';
    AddRolesToAuthId.Payload.Payload = {
      AuthId,
      RoleIds
    };
    this.ws.sendMessage(AddRolesToAuthId, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === AddRolesToAuthId.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удаление роли у пользователя
  removeRolesFromAuthId(AuthId: number, RoleIds: number[]): Promise<any> {
    const RemoveRolesToAuthId = new Request();
    RemoveRolesToAuthId.CorrelationId = 'RemoveRolesToAuthId_' + ((Math.random() * (999)).toString());
    RemoveRolesToAuthId.Payload.Type = 'Auth.RemoveRolesFromAuthId';
    RemoveRolesToAuthId.Payload.Payload = {
      AuthId,
      RoleIds
    };
    this.ws.sendMessage(RemoveRolesToAuthId, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemoveRolesToAuthId.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавление разрешающего права к пользователю
  assignPermissionsToAuthId(AuthId: number, PermissionIds: number[]): Promise<any> {
    const AssignPermissionsToAuthId = new Request();
    AssignPermissionsToAuthId.CorrelationId = 'AssignPermissionsToAuthId_' + ((Math.random() * (999)).toString());
    AssignPermissionsToAuthId.Payload.Type = 'Auth.AssignPermissionsToAuthId';
    AssignPermissionsToAuthId.Payload.Payload = {
      AuthId,
      PermissionIds
    };
    this.ws.sendMessage(AssignPermissionsToAuthId, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === AssignPermissionsToAuthId.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удаление права у пользователя
  removePermissionsFromAuthId(AuthId: number, PermissionIds: number[]): Promise<any> {
    const RemovePermissionsFromAuthId = new Request();
    RemovePermissionsFromAuthId.CorrelationId = 'RemovePermissionsFromAuthId_' + ((Math.random() * (999)).toString());
    RemovePermissionsFromAuthId.Payload.Type = 'Auth.RemovePermissionsFromAuthId';
    RemovePermissionsFromAuthId.Payload.Payload = {
      AuthId,
      PermissionIds
    };
    this.ws.sendMessage(RemovePermissionsFromAuthId, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === RemovePermissionsFromAuthId.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // добавление разрешающего права к пользователю
  // Внешний метод Auth.AssignPermissionsToAuthId
  // —
  //     public class AssignPermissionsToAuthIdCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long[] PermissionIds { get; set; }
  //     }

  // добавление запрещающего права к пользователю
  // Внешний метод Auth.DenyPermissionsForAuthId
  //
  //     public class DenyPermissionsForAuthIdCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long[] PermissionIds { get; set; }
  //     }

  // удаление права у пользователя
  // Внешний метод Auth.RemovePermissionsFromAuthId
  //
  //     public class RemovePermissionsFromAuthIdCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long[] PermissionIds { get; set; }
  //     }




  // добавление массива прав в каталог
  // Внешний метод Auth.AddPermissionsToPermissionCatalog

  // получение списка прав принадлежащих пользователю
  // Внешний метод Auth.GetAuthIdPermissions

  // получение списка ролей принадлежащих пользователю
  // Внешний метод Auth.GetAuthIdRoles


  // заблокировать учетную запись на сервре авторизации
  // Внешний метод Auth.BlockAuthId
  // —
  //
  //     public class BlockAuthIdCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //     }

  // разблокировать учетную запись на сервере авторизации
  // Внешний метод Auth.UnblockAuthId
  // —
  //
  // public class UnblockAuthIdCommand: IHaveResult<Nothing>
  // {
  //     [Required]
  //     public long AuthId { get; set; }
  // }

  // удалить учетную запись на сервере авторизации
  // Внешний метод Auth.RemoveAuthId
  // —
  //
  // public class RemoveAuthIdCommand : IHaveResult<Nothing>
  // {
  //     [Required]
  //     public long AuthId { get; set; }
  // }


  // дать право раздовать права
  // Внешний метод Auth.GrantPermission
  //
  //     public class GrantPermissionCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long PermissionId { get; set; }
  //     }

  // дать право раздовать роли
  // Внешний метод Auth.GrantRole
  //
  //     public class GrantRoleCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long RoleId { get; set; }
  //     }

  // убрать право раздовать права
  // Внешний метод Auth.RevokePermission
  //
  //     public class RevokePermissionCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long PermissionId { get; set; }
  //     }

  // убрать право раздовать роли
  // Внешний метод Auth.RevokeRole
  //
  //     public class RevokeRoleCommand : IHaveResult<Nothing>
  //     {
  //         [Required]
  //         public long AuthId { get; set; }
  //         [Required]
  //         public long RoleId { get; set; }
  //     }

}
