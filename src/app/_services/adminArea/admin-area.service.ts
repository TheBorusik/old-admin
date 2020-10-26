import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

export interface WfmProcessVersion {
  Enable: boolean,
  Locked: boolean,
  IsDefault: boolean,
  MaxPriority: number,
  Version: string
}

export interface WfmProcess {
  Name: string,
  Description: string,
  DefaultVersion: string,
  Versions: [WfmProcessVersion]
  Enable: boolean,
  Locked: boolean,
  MaxPriority: number,
  Version: string,
  ModifyTimeStamp: string,
  ProcessConfig: {
    StartupStageName: string,
    Stages: object;
    WebData: {
      LineType: string;
      ShowLines: boolean;
      ShowLineLabels: boolean;
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {

  constructor(private ws: WebSocketService, public app: AppService) {
  }

}
