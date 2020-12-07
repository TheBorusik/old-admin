import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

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
  Json: object;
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
    // AdapterInfo.GetAdaptersInfo
  }

  // Получить список мануальных процессов WFM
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
              reject(JSON.stringify(result.Payload, null, 4));
            }
          } else if (result.Type === 'Error') {
            reject(JSON.stringify(result.Payload.Code, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

}
