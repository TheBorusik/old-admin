import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {LeaderLine} from '../../../../node_modules/leader-line';
import {AppService} from '../app/app.service';

// export interface WfmProcess {
//   Name: string,
//   Description: string,
//   DefaultVersion: string,
//   Versions: [WfmProcessVersion]
// }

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
  public wfmProcess: WfmProcess;
  public wfmProcessConfigure: string;
  public wfmStage: object;
  public wfmStageConfigure: string;
  public Lines = new Array<LeaderLine>();
  public StageTypes = ['Transform', 'Command', 'SubStart', 'Event', 'Final'];

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // region WFM

  // Получить списко процессов WFM
  getWfmProcesses(): Promise<WfmProcess[]> {
    const GetWfmProcesses = new Request();
    GetWfmProcesses.CorrelationId = 'GetWfmProcesses_' + ((Math.random() * (999)).toString());
    GetWfmProcesses.Payload.Type = 'AdminArea.GetProcesses';
    GetWfmProcesses.Payload.Payload = {};
    console.log(GetWfmProcesses);
    this.ws.sendMessage(GetWfmProcesses, true);
    return new Promise<WfmProcess[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetWfmProcesses.CorrelationId) {
          if (result.Type === 'Response') {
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
            resolve(Result.Processes);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить конфигурацию процесса указанной версии
  getProcessConfiguration(Name: string, Version: string): Promise<WfmProcess> {
    const getWfmProcessConfiguration = new Request();
    getWfmProcessConfiguration.CorrelationId = 'getWfmProcessConfiguration_' + ((Math.random() * (999)).toString());
    getWfmProcessConfiguration.Payload.Type = 'AdminArea.GetProcessConfiguration';
    getWfmProcessConfiguration.Payload.Payload = {
      Name, Version
    };
    console.log(getWfmProcessConfiguration);
    this.ws.sendMessage(getWfmProcessConfiguration, true);
    return new Promise<WfmProcess>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === getWfmProcessConfiguration.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result}} = result;
            this.wfmProcess = Result;
            if (!this.wfmProcess.ProcessConfig.WebData) {
              this.wfmProcess.ProcessConfig.WebData = {
                LineType: 'grid',
                ShowLines: true,
                ShowLineLabels: false
              };
            }
            this.getStageReturns();
            resolve(Result);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Установка признака 'По умолчанию' на версии процесса
  setProcessDefaultVersion(Name: string, Version: string): Promise<string> {
    const SetProcessDefaultVersion = new Request();
    SetProcessDefaultVersion.CorrelationId = 'SetProcessDefaultVersion_' + ((Math.random() * (999)).toString());
    SetProcessDefaultVersion.Payload.Type = 'AdminArea.SetProcessDefaultVersion';
    SetProcessDefaultVersion.Payload.Payload = {
      Name, Version
    };
    console.log(SetProcessDefaultVersion);
    this.ws.sendMessage(SetProcessDefaultVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === SetProcessDefaultVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Включение/отключение версии процесса
  enableProcess(Name: string, Version: string, Enable: boolean): Promise<string> {
    const EnableWfmProcesses = new Request();
    EnableWfmProcesses.CorrelationId = 'EnableWfmProcesses_' + ((Math.random() * (999)).toString());
    EnableWfmProcesses.Payload.Type = 'AdminArea.EnableProcess';
    EnableWfmProcesses.Payload.Payload = {
      Name, Version, Enable
    };
    console.log(EnableWfmProcesses);
    this.ws.sendMessage(EnableWfmProcesses, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === EnableWfmProcesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Блокировка версии процесса
  lockProcess(Name: string, Version: string): Promise<string> {
    const LockWfmProcesses = new Request();
    LockWfmProcesses.CorrelationId = 'LockWfmProcesses_' + ((Math.random() * (999)).toString());
    LockWfmProcesses.Payload.Type = 'AdminArea.LockProcessVersion';
    LockWfmProcesses.Payload.Payload = {
      Name, Version
    };
    console.log(LockWfmProcesses);
    this.ws.sendMessage(LockWfmProcesses, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === LockWfmProcesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Разблокировка версии процесса для радактирования
  unlockProcess(Name: string, Version: string): Promise<string> {
    const UnLockWfmProcessVersion = new Request();
    UnLockWfmProcessVersion.CorrelationId = 'UnLockWfmProcessVersion_' + ((Math.random() * (999)).toString());
    UnLockWfmProcessVersion.Payload.Type = 'AdminArea.UnLockProcessVersion';
    UnLockWfmProcessVersion.Payload.Payload = {
      Name, Version
    };
    console.log(UnLockWfmProcessVersion);
    this.ws.sendMessage(UnLockWfmProcessVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UnLockWfmProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Установка/изменение описания для процесса
  setProcessDescription(Name: string, Description: string): Promise<string> {
    const SetWfmProcessDescription = new Request();
    SetWfmProcessDescription.CorrelationId = 'SetWfmProcessDescription_' + ((Math.random() * (999)).toString());
    SetWfmProcessDescription.Payload.Type = 'AdminArea.SetProcessDescription';
    SetWfmProcessDescription.Payload.Payload = {
      Name, Description
    };
    console.log(SetWfmProcessDescription);
    this.ws.sendMessage(SetWfmProcessDescription, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === SetWfmProcessDescription.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Сохранить конфигурацию указанной версии процесса в файле экспорта данных (Base64 string)
  saveFileProcessVersion(Process): Promise<string> {
    const SaveWfmProcessVersion = new Request();
    SaveWfmProcessVersion.CorrelationId = 'SaveWfmProcessVersion_' + ((Math.random() * (999)).toString());
    SaveWfmProcessVersion.Payload.Type = 'AdminArea.SaveProcessVersion';
    SaveWfmProcessVersion.Payload.Payload = {
      Name: Process.Name,
      Version: Process.Version,
      ProcessConfig: Process.ProcessConfig
    };
    console.log(SaveWfmProcessVersion);
    this.ws.sendMessage(SaveWfmProcessVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === SaveWfmProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result}} = result;
            // string B64Data { get; set; }
            resolve(Result);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Загрузить версию процесса, из dump данных формируем конфигурацию
  //
  //     [SalExternalMethod("AdminArea.LoadProcessVersion")]
  //     public class LoadProcessVersionCommand : IHaveResult<LoadProcessVersionResult>
  //     {
  //         [Required] public string B64Data { get; set; }
  //     }
  //
  //     public class LoadProcessVersionResult : ICommandResult
  //     {
  //         public string Name { get; set; }
  //         public string Version { get; set; }
  //         public bool Locked { get; set; }
  //         public bool Enable { get; set; }
  //         public int MaxPriority { get; set; }
  //         public JObject ProcessConfig { get; set; }
  //     }

  // Сохранить конфигурацию указанной версии процесса в БД
  storeProcessVersion(Process): Promise<string> {
    console.log(Process);
    const StoreWfmProcessVersion = new Request();
    StoreWfmProcessVersion.CorrelationId = 'StoreWfmProcessVersion_' + ((Math.random() * (999)).toString());
    StoreWfmProcessVersion.Payload.Type = 'AdminArea.StoreProcessVersion';
    StoreWfmProcessVersion.Payload.Payload = {
      Name: Process.Name,
      Version: Process.Version,
      MaxPriority: Process.MaxPriority,
      Enable: Process.Enable,
      ProcessConfig: Process.ProcessConfig
    };
    console.log(StoreWfmProcessVersion);
    this.ws.sendMessage(StoreWfmProcessVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === StoreWfmProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result}} = result;
            resolve(Result);
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Создать процесс в БД
  //
  //     [SalExternalMethod("AdminArea.CreateProcess")]
  //     public class CreateProcessCommand : IHaveResult<Nothing>
  //     {
  //         [Required] public string Name { get; set; }
  //         public string Description { get; set; }
  //     }

  // Создать версию процесса в БД
  //
  //     [SalExternalMethod("AdminArea.CreateProcessVersion")]
  //     public class CreateProcessVersionCommand : IHaveResult<CreateProcessVersionResult>
  //     {
  //         [Required] public string Name { get; set; }
  //         [Required] public string Version { get; set; }
  //     }
  //
  //     public class CreateProcessVersionResult : ICommandResult
  //     {
  //         public string Name { get; set; }
  //         public string Version { get; set; }
  //         public bool Locked { get; set; }
  //         public bool Enable { get; set; }
  //         public int MaxPriority { get; set; }
  //         public JObject ProcessConfig { get; set; }
  //     }

  // Экспортировать версию процесса, читаем конфигурацию из БД и формируем данные экспорта (Base64 string)
  //
  //     [SalExternalMethod("AdminArea.ExportProcessVersion")]
  //     public class ExportProcessVersionCommand : IHaveResult<ExportProcessVersionResult>
  //     {
  //         [Required] public string Name { get; set; }
  //         [Required] public string Version { get; set; }
  //     }
  //
  //     public class ExportProcessVersionResult : ICommandResult
  //     {
  //         public string B64Data { get; set; }
  //     }

  // Импортировать версию процесса, из dump данных формируем конфигурацию и пишем ее в базу
  //
  //     [SalExternalMethod("AdminArea.ImportProcessVersion")]
  //     public class ImportProcessVersionCommand : IHaveResult<ImportProcessVersionResult>
  //     {
  //         [Required] public string B64Data { get; set; }
  //     }
  //
  //     public class ImportProcessVersionResult : ICommandResult
  //     {
  //         public string Name { get; set; }
  //         public string Version { get; set; }
  //         public bool Locked { get; set; }
  //         public bool Enable { get; set; }
  //         public int MaxPriority { get; set; }
  //         public bool Saved { get; set; }
  //         public string SaveErrorCode { get; set; }
  //         public JObject ProcessConfig { get; set; }
  //     }

  // Удалить конфигурацию всех версий процесса из БД
  //
  //     [SalExternalMethod("AdminArea.RemoveProcess")]
  //     public class RemoveProcessCommand : IHaveResult<Nothing>
  //     {
  //         [Required] public string Name { get; set; }
  //     }

  // Удалить конфигурацию указанной версии процесса из БД
  //
  //     [SalExternalMethod("AdminArea.RemoveProcessVersion")]
  //     public class RemoveProcessVersionCommand : IHaveResult<Nothing>
  //     {
  //         [Required] public string Name { get; set; }
  //         [Required] public string Version { get; set; }
  //     }

  // Проверка скрипта
  validateScript() {
    // AdminArea.ValidateScript
    //   //     {
    //   //         public ScriptTypes ScriptType { get; set; }
    //   //         public string Text { get; set; }
    //   //     }
    //   //     public enum ScriptTypes
    //   //     {
    //   //         Script,
    //   //         MakeCommand,
    //   //         MakeEvent,
    //   //         MakeSub,
    //   //         MakeResult,
    //   //         ProcessResult
    //   //     }
  }

  // Добавить шаг процесса
  addStage(type: string) {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add new ' + type + ' Stage', 'Stage name');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const name = dialog.componentInstance.InputRequest;
        let newStage;
        switch (type) {
          case 'Transform' : {
            newStage = {
              Type: type,
              Script: 'return "2";',
              WebData: {
                Position: {x: 0, y: 0}
              }
            };
            break;
          }
          case 'Command' : {
            newStage = {
              Type: type,
              CommandName: '',
              MakeCommandPayloadScript: '',
              Script: 'return "3";',
              WebData: {
                Position: {x: 0, y: 0}
              }
            };
            break;
          }
          case 'Event' : {
            newStage = {
              Type: type,
              EventName: '',
              NextStageName: '4',
              MakeEventPayloadScript: '',
              WebData: {
                Position: {x: 0, y: 0}
              }
            };
            break;
          }
          case 'SubStart' : {
            newStage = {
              Type: type,
              Script: 'return "5";',
              ProcessName: '',
              ProcessVersion: '',
              MakeInitParamScript: '',
              WebData: {
                Position: {x: 0, y: 0}
              }
            };
            break;
          }
          case 'Final' : {
            newStage = {
              Type: type,
              MakeResultPayloadScript: '',
              WebData: {
                Position: {x: 0, y: 0}
              }
            };
            break;
          }
        }
        const stages = {};
        stages[name] = newStage;
        console.log(stages);
        this.wfmProcess.ProcessConfig.Stages[name] = newStage;
        this.getStageReturns();
        setTimeout(() => {
          this.lineCreate();
        }, 100);
      }
    });
  }

  // редактировать шаг проесса
  editStage(stage: string) {
    console.log(this.wfmProcess.ProcessConfig.Stages[stage]);
    this.wfmStageConfigure = stage;
    this.wfmStage = this.wfmProcess.ProcessConfig.Stages[stage];
    this.app.navigate('/home/wfm/configure/' + this.wfmProcessConfigure.replace(/\s/g, '') + '/stage', stage);
  }

  // Установить старотовый шаг
  setStartupStage(stage: string) {
    this.wfmProcess.ProcessConfig.StartupStageName = stage;
    this.getStageReturns();
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }

  // Удалить шаг
  deleteStage(stage: string) {
    delete this.wfmProcess.ProcessConfig.Stages[stage];
    this.getStageReturns();
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }

  // Получить все ретурны шага
  getStageReturns() {
    Object.keys(this.wfmProcess.ProcessConfig.Stages).forEach(item => {
      if (!this.wfmProcess.ProcessConfig.Stages[item].WebData.Position) {
        this.wfmProcess.ProcessConfig.Stages[item].WebData.Position = {x: 0, y: 0};
      }
      switch (this.wfmProcess.ProcessConfig.Stages[item].Type) {
        case 'Final' : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#F6511D';
          break;
        }
        case 'SubStart' : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#0089ED';
          break;
        }
        case 'Event' : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#FCA6ED';
          break;
        }
        case 'Command' : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#0FD334';
          break;
        }
        case 'Transform' : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#0F8B8D';
          break;
        }
        default : {
          this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#50514F';
        }
      }
      if (this.wfmProcess.ProcessConfig.StartupStageName === item) {
        this.wfmProcess.ProcessConfig.Stages[item].WebData.Color = '#5CADD5';
      }
      const regexp = (RegExp('return\\s+"(.*)"', 'g'));
      const script = this.wfmProcess.ProcessConfig.Stages[item].Script;
      if (script) {
        this.wfmProcess.ProcessConfig.Stages[item].Return = new Array<string>();
        [...script.matchAll(regexp)].forEach(returns => {
          if (returns[1].length > 0) {
            this.wfmProcess.ProcessConfig.Stages[item].Return.push(returns[1]);
            const find = this.wfmProcess.ProcessConfig.Stages[item].Return.indexOf(returns[1]);
            if (find === -1) {
              this.wfmProcess.ProcessConfig.Stages[item].Return.push(returns[1]);
            }
          }
        });
      } else if (this.wfmProcess.ProcessConfig.Stages[item].NextStageName) {
        this.wfmProcess.ProcessConfig.Stages[item].Return = new Array<string>();
        this.wfmProcess.ProcessConfig.Stages[item].Return.push(this.wfmProcess.ProcessConfig.Stages[item].NextStageName);
      }
    });
  }

  // Создать линию
  lineCreate() {
      this.lineRemove();
      LeaderLine.positionByWindowResize = true;
      Object.keys(this.wfmProcess.ProcessConfig.Stages).forEach(key => {
        if (this.wfmProcess.ProcessConfig.Stages[key].Return) {
          this.wfmProcess.ProcessConfig.Stages[key].Return.forEach(end => {
            if (this.wfmProcess.ProcessConfig.Stages[end]) {
              const startColor = this.wfmProcess.ProcessConfig.Stages[key].WebData.Color;
              const endColor = this.wfmProcess.ProcessConfig.Stages[end].WebData.Color;
              const line = new LeaderLine(
                document.getElementById(key),
                document.getElementById(end),
                {
                  hide: !this.wfmProcess.ProcessConfig.WebData.ShowLines,
                  startPlugColor: startColor,
                  endPlugColor: endColor,
                  gradient: true,
                  startPlug: 'disc',
                  path: this.wfmProcess.ProcessConfig.WebData.LineType,
                  startLabel: this.wfmProcess.ProcessConfig.WebData.ShowLineLabels ? LeaderLine.pathLabel(
                    {
                      text: this.wfmProcess.ProcessConfig.Stages[key].Type,
                      color: this.wfmProcess.ProcessConfig.Stages[key].WebData.Color
                    }) : null,
                  endLabel: this.wfmProcess.ProcessConfig.WebData.ShowLineLabels ? LeaderLine.pathLabel(
                    {
                      text: this.wfmProcess.ProcessConfig.Stages[end].Type,
                      color: this.wfmProcess.ProcessConfig.Stages[end].WebData.Color
                    }) : null,
                }
              );
              this.Lines.push(line);
            }
          });
        }
      });
      setTimeout(() => {
        this.linesUpdate();
      }, 100);
  }

  // Обновить позиции всех линий
  linesUpdate() {
    this.Lines.forEach(line => {
      line.position();
    });
  }

  // Показать/Скрыть линии
  lineHideShow() {
    this.Lines.forEach(line => {
      if (this.wfmProcess.ProcessConfig.WebData.ShowLines) {
        line.show('draw');
      } else {
        line.hide('fade');
      }
    });
  }

  // Удалить все линии
  lineRemove() {
    this.Lines.forEach(line => {
      line.remove();
    });
    this.Lines = new Array<any>();
  }

  // Обновить позицию шага
  setStagePosition(key, config) {
    const offsetX = document.getElementById('boundary').offsetWidth - 220;
    console.log(offsetX, config.ProcessConfig.Stages[key].WebData.Position.x);
    const element = document.getElementById(key);
    const values = element.style.transform.split(/\w+\(|\);?/);
    if (!values[1] || !values[1].length) {
      return [];
    }
    const transform = values[1].split(/,\s?/g);
    if (config.ProcessConfig.Stages[key].WebData.Position.x > offsetX) {
      config.ProcessConfig.Stages[key].WebData.Position.x = offsetX;
    } else {
      config.ProcessConfig.Stages[key].WebData.Position = {
        x: Number(transform[0].replace('px', '')),
        y: Number(transform[1].replace('px', ''))
      };
    }
    console.log(config.ProcessConfig.Stages[key].WebData.Position);
  }

  // endregion
}
