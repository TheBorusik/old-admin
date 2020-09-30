import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

export interface Process {
  Name: string,
  Description: string,
  DefaultVersion: string,
  Versions: [Version]
}

export interface Version {
  Enable: boolean,
  Locked: boolean,
  IsDefault: boolean,
  MaxPriority: number,
  Version: string
}

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {

  constructor(private ws: WebSocketService) {
  }

  // region WFM

  // Получить списко процессов WFM
  getWfmProcesses(): Promise<Object> {
    const GetWfmProcesses = new Request();
    GetWfmProcesses.CorrelationId = 'GetWfmProcesses_' + ((Math.random() * (999)).toString());
    GetWfmProcesses.Payload.Type = 'AdminArea.GetProcesses';
    GetWfmProcesses.Payload.Payload = {};
    console.log(GetWfmProcesses);
    this.ws.sendMessage(GetWfmProcesses, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.Type === 'Response') {
          if (result.CorrelationId === GetWfmProcesses.CorrelationId) {
            const {Payload: {Result}} = result;
            // Result.Orders.forEach(item => {
            //   item.DateTime = new Date(item.DateTime).toLocaleString();
            // });
            resolve(Result);
            sub.unsubscribe();
          }
        }
      });
    });
  }

  // Включение/отключение версии процесса
  enableProcess(Name: string, Version: string, Enable: boolean): Promise<Object> {
    const EnableWfmProcesses = new Request();
    EnableWfmProcesses.CorrelationId = 'EnableWfmProcesses_' + ((Math.random() * (999)).toString());
    EnableWfmProcesses.Payload.Type = 'AdminArea.EnableProcess';
    EnableWfmProcesses.Payload.Payload = {
      Name, Version, Enable
    };
    console.log(EnableWfmProcesses);
    this.ws.sendMessage(EnableWfmProcesses, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.Type === 'Response') {
          if (result.CorrelationId === EnableWfmProcesses.CorrelationId) {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
            sub.unsubscribe();
          }
        }
      });
    });
  }

  // Блокировка версии процесса
  lockProcess(Name: string, Version: string): Promise<Object> {
    const LockWfmProcesses = new Request();
    LockWfmProcesses.CorrelationId = 'LockWfmProcesses_' + ((Math.random() * (999)).toString());
    LockWfmProcesses.Payload.Type = 'AdminArea.LockProcessVersion';
    LockWfmProcesses.Payload.Payload = {
      Name, Version
    };
    console.log(LockWfmProcesses);
    this.ws.sendMessage(LockWfmProcesses, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.Type === 'Response') {
          if (result.CorrelationId === LockWfmProcesses.CorrelationId) {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
            sub.unsubscribe();
          }
        }
      });
    });
  }

  // AdminArea.LockProcessVersion
  //     {
  //         [Required] public string Name { get; set; }
  //         [Required] public string Version { get; set; }
  //     }

  // AdminArea.ValidateScript
  //     {
  //         public ScriptTypes ScriptType { get; set; }
  //         public string Text { get; set; }
  //     }
  //     public enum ScriptTypes
  //     {
  //         Script,
  //         MakeCommand,
  //         MakeEvent,
  //         MakeSub,
  //         MakeResult,
  //         ProcessResult
  //     }

  // endregion
}
