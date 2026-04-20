import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {Command} from '../web-socket/socket-model';

export interface Info {
  Name: string,
  Type: string,
  Level: string,
}

export interface CRUDModel {
  Model: string;
  Action: string;
  CommandName: string;
}

export interface AdapterCommand {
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
  Commands: AdapterCommand[];
  Events: Event[];
}


@Injectable({
  providedIn: 'root'
})
export class AdapterInfoService {
  CRUDModels = new Array<CRUDModel>();
  Commands = new Array<AdapterCommand>();
  Events = new Array<Event>();

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // Получить список доступных команд
  GetAdaptersInfo() {
    this.ws.Command(Command.AdaptersInfoGet, {}, true).then(result => {
      result.Adapters.forEach(item => {
        this.Events = this.Events.concat(item.Events);
        this.Commands = this.Commands.concat(item.Commands);
      });
      this.Events = this.app.uniq_array(this.Events, 'Name');
      this.Commands = this.app.uniq_array(this.Commands, 'Name');
      this.CRUDModels = result.CRUDModels;
    });
  }
}
