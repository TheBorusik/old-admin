import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {SendCommandPayload} from '../admin-area/admin-area.service';

export interface Info {
  Name: string,
  Type: string,
  Level: string,
}

export interface Command {
  Adapter: Info;
  Name: string;
  Dto: string;
  ResultDto: string;
  Json: string;
}

export interface Event {
  Name: string;
  Adapter?: Info;
  Dto?: string;
}

export interface AdapterInfo {
  Info: Info;
  Commands: Command[];
  Events: Event[];
}


@Injectable({
  providedIn: 'root'
})
export class AdapterInfoService {

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // Получить список доступных команд
  GetAdaptersInfo(): Promise<AdapterInfo[]> {
    const GetAdaptersInfo = new Request();
    GetAdaptersInfo.Payload.Payload = {};
    GetAdaptersInfo.CorrelationId = 'GetAdaptersInfo_' + ((Math.random() * (999)).toString());
    GetAdaptersInfo.Payload.Type = 'AdapterInfo.GetAdaptersInfo';
    this.ws.sendMessage(GetAdaptersInfo, true);
    return new Promise<AdapterInfo[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAdaptersInfo.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Adapters);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
          } else if (result.Type === 'Error') {
            reject(JSON.stringify(result.Payload.Code, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Deprecated
  // // Отправка запроса к бэк адаптерам
  // sendCommand(Name, Command, Body, local?): Promise<any> {
  //   return new Promise<any>((resolve, reject) => {
  //     const SendCommand = new Request();
  //     SendCommand.CorrelationId = 'SendCommand_' + ((Math.random() * (999)).toString());
  //     SendCommand.Payload.Type = 'AdapterInfo.SendCommand';
  //     SendCommand.Payload.Payload = {
  //       CommandBody: JSON.stringify(Body, null, 2),
  //       AdapterName: local ? 'local' : 'Docker#1',
  //       AdapterType: Name,
  //       CommandName: Command,
  //       CreateNewSession: false,
  //       Level: 'BACK',
  //       SessionFields: new Array<{}>()
  //     } as SendCommandPayload;
  //     this.ws.sendMessage(SendCommand, false);
  //     const sub = this.ws.message.subscribe(result => {
  //       if (result.CorrelationId === SendCommand.CorrelationId) {
  //         if (result.Type === 'Response') {
  //           const {Payload: {Result, Error}} = result;
  //           if (Result.ResultCode === 'Success') {
  //             resolve(Result);
  //           } else {
  //             reject(Error);
  //           }
  //         } else {
  //           reject(result);
  //         }
  //         sub.unsubscribe();
  //       }
  //     });
  //   });
  // }

}
