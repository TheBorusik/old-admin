import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

export interface PermissionTree {
  Expandable: boolean,
  Level: number,
  Type: string,
  PermissionId?: number,
  CatalogId?: number,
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

@Injectable({
  providedIn: 'root'
})
export class AuthAdapterService {
  PermissionTree: PermissionTree[];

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

  // получения списка каталогов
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

  // получение списка прав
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

  // добавление или изменение каталога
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

  // удаление каталога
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

  // добавление или изменение права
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
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // удаление права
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

  // добавление или изменение роли
  // Внешний метод Auth.UpsertRole

  // удаление роли
  // Внешний метод Auth.RemoveRole

  // добавление права в каталог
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
}
