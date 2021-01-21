import { Injectable } from '@angular/core';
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

@Injectable({
  providedIn: 'root'
})
export class AuthAdapterService {
  PermissionTree: PermissionTree[];

  constructor(private ws: WebSocketService) {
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
}
