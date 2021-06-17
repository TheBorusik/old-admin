import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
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
  Commands = new Array<Command>();
  Events = new Array<Event>();

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // Получить список доступных команд
  GetAdaptersInfo() {
    this.ws.Command('GetAdaptersInfo', 'AdapterInfo.GetAdaptersInfo', {}, true).then(result => {
      result.Adapters.forEach(item => {
        this.Events = this.Events.concat(item.Events);
        this.Commands = this.Commands.concat(item.Commands);
      });
      this.Events = this.app.uniq_array(this.Events, 'Name');
      this.Commands = this.app.uniq_array(this.Commands, 'Name');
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
