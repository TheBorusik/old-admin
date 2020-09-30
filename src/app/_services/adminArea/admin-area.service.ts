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
            Result.Processes.sort((a, b) => {
              if (a.Name > b.Name) {
                return -1;
              }
              if (a.Name < b.Name) {
                return 1;
              }
            });
            Result.Processes.forEach(process => {
              process.Versions.sort((a, b) => {
                if (a.Version > b.Version) {
                  return -1;
                }
                if (a.Version < b.Version) {
                  return 1;
                }
              });
            });
            resolve(Result);
            sub.unsubscribe();
          }
        }
      });
    });
  }

  // Получить конфигурацию процесса указанной версии
  getProcessConfiguration(Name: string, Version: string): Promise<Object> {
    const getWfmProcessConfiguration = new Request();
    getWfmProcessConfiguration.CorrelationId = 'getWfmProcessConfiguration_' + ((Math.random() * (999)).toString());
    getWfmProcessConfiguration.Payload.Type = 'AdminArea.GetProcessConfiguration';
    getWfmProcessConfiguration.Payload.Payload = {
      Name, Version
    };
    console.log(getWfmProcessConfiguration);
    this.ws.sendMessage(getWfmProcessConfiguration, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.Type === 'Response') {
          if (result.CorrelationId === getWfmProcessConfiguration.CorrelationId) {
            const {Payload: {Result}} = result;
            resolve(Result);
            sub.unsubscribe();
          }
        }
      });
    });
  }

  // Установка признака 'По умолчанию' на версии процесса
  setProcessDefaultVersion(Name: string, Version: string): Promise<Object> {
    const SetProcessDefaultVersion = new Request();
    SetProcessDefaultVersion.CorrelationId = 'SetProcessDefaultVersion_' + ((Math.random() * (999)).toString());
    SetProcessDefaultVersion.Payload.Type = 'AdminArea.SetProcessDefaultVersion';
    SetProcessDefaultVersion.Payload.Payload = {
      Name, Version
    };
    console.log(SetProcessDefaultVersion);
    this.ws.sendMessage(SetProcessDefaultVersion, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.message.subscribe(result => {
        if (result.Type === 'Response') {
          if (result.CorrelationId === SetProcessDefaultVersion.CorrelationId) {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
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
