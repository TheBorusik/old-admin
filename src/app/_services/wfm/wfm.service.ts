import {Injectable} from '@angular/core';
import {Command, Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {LeaderLine} from 'src/assets/leader-line.js';
import {Subject} from 'rxjs';

export interface ProcessVersion {
  Enable: boolean,
  Locked: boolean,
  IsDefault: boolean,
  MaxPriority: number,
  Version: string
}

export interface Process {
  Name: string,
  Description: string,
  DefaultVersion: string,
  Versions: [ProcessVersion]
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
      LineSize: number;
      ShowLines: boolean;
      ShowLineLabels: boolean;
      Arrows?: object;
      StageSize?: string;
    }
  }
}

export interface ViewProcess {
  ProcessId: number,
  Name: string,
  Version: string,
  Status: string,
  StatusTimeStamp: string,
  Priority: any,
  Worker: string,
  Cause: string,
  TimeStamp: string,
  ResultCode: string,
  RegisterTimestamp: string,
  EndTimestamp: string,
  Elapsed: number
}

export interface ProcessData {
  ProcessId: number,
  Context: object,
  Session: object,
  InitSession: object,
  InitObject: object,
  ParentProcess: ProcessData,
  ProcessName: string,
  ProcessVersion: string,
  CurrentStageIndex: number
}

export interface StageData {
  Index: number,
  ParentIndex: number,
  ProcessName: string,
  ProcessVersion: string,
  Name: string,
  Type: string,
  ProcessingStatus: string,
  PreProcessingData: object,
  PostProcessingData: object,
  ContextDiff: object,
  SessionDiff: object,
  NextStageName: string,
  BeginTimeStamp: string,
  EndTimeStamp: string,
  Elapsed: string,
  WfmElapsed: string,
  NextStageIndex: number,
  PrevStageIndex: number,
  SubStartIndex: number,
  ManualControlCause: object
  Childes?: StageData[];
}

export interface ProcessInfo {
  ProcessId: number,
  Data: ProcessData,
  ProcessName: string,
  ProcessVersion: string,
  Priority: number,
  CurrentStageIndex: number,
  ProcessedStagesCount: number,
  Stages: StageData[],
  Status: string,
  StatusTimestamp: string,
  RegisterTimestamp: string,
  EndTimestamp: string,
  ManualControlCause: object,
  ResultRecipient: object,
  WfmElapsed: string,
  TimeStamp?: string
}

export interface ProcessFilter {
  FieldName: string;
  ComparisonOperator: string;
  Values: string[];
}

export interface ProcessTree {
  Name: string,
  Process: Process,
  Child: [ProcessTree]
}

export interface FilterInfo {
  FilterName: string;
  FieldType: FilterFieldType;
  ObjectFiendName: string;
  IsPrimaryKey: boolean;
}

export interface ReleaseInfo {
  ReleaseName: string;
  ProcessNames: string[];
  ReleaseDate: string;
}

export enum FilterFieldType {
  Long,
  Decimal,
  DateTime,
  TimeStamp,
  String
}

export enum ComparisonOperators {
  Equal,     //                                     - для все типов
  NotEqual,    //                          - для все типов
  LessThan,        //                          - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
  LessThanOrEqual, //                - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
  GreaterThan,       //                    - Long, Decimal, DateTime, TimeStamp  (со строкам работает но не имеет смысла)
  GreaterThanOrEqual,  //        - Long, Decimal, DateTime, TimeStamp (со строкам работает но не имеет смысла)
  StartsWith,            //                  - String
  Contains,                //                 - String
  EndsWith,                  //             - String
  Regex,                       //               - String
  RegexCase,                     //       - String
  In, //      - все (предлагаю исключить DateTime, TimeStamp)
  NotIn,//   - все (предлагаю исключить DateTime, TimeStamp)
  Between,// - все (предлагаю исключить TimeStamp, String)
}

@Injectable({
  providedIn: 'root'
})
export class WfmService {
  // region WFM Configurator
  public PROCESSES_DATA: Process[];
  public ProcessConfigure: Process;
  public ProcessConfigureName: string;
  public Stage: object;
  public StageConfigure: string;
  public Lines = new Array<{ Element: any, Line: LeaderLine }>();
  public StageTypes = ['Transform', 'Command', 'SubStart', 'Event', 'Final'];
  public ProcessTree;
  public ProcessUpdated: string;
  public SearchValue: string;
  public ProcessList: boolean = false;
  public update: Subject<any> = new Subject<any>();
  // endregion

  // region WFM Viewer
  public MANUAL_PROCESS_DATA: ViewProcess[] = [];
  public ManualCount: number;
  public IDLE_PROCESS_DATA: ViewProcess[] = [];
  public IdleCount: number;
  public CORRUPTED_PROCESS_DATA: ViewProcess[] = [];
  public CorruptedCount: number;
  public COMPLETED_PROCESS_DATA: ViewProcess[] = [];
  public CompletedCount: number;
  public ProcessView: ProcessInfo;
  public ProcessViewName: string;
  public ProcessType: string;
  public ProcessFilters = new Array<ProcessFilter>();
  public viewerSelectTab: string;
  public viewerTabIndex: number;
  public PreviewProcess: Process;

  // endregion

  constructor(public ws: WebSocketService, public app: AppService) {
  }

  // region WFM Configurator

  // Получить список процессов WFM
  getWfmProcesses(): Promise<Process[]> {
    return new Promise<Process[]>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessesGet, {}).then(result => {
        resolve(result.Processes);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить конфигурацию процесса указанной версии
  getProcessConfiguration(Process: Process, Version: string): Promise<Process> {
    const getWfmProcessConfiguration = new Request();
    getWfmProcessConfiguration.CorrelationId = 'getWfmProcessConfiguration_' + ((Math.random() * (999)).toString());
    getWfmProcessConfiguration.Payload.Type = 'WFM.GetProcessConfiguration';
    getWfmProcessConfiguration.Payload.Payload = {
      Name: Process.Name, Version
    };
    this.ws.sendMessage(getWfmProcessConfiguration, true);
    return new Promise<Process>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === getWfmProcessConfiguration.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              this.ProcessConfigure = Result;
              this.ProcessConfigure.Versions = Process.Versions;
              if (Object.keys(this.ProcessConfigure.ProcessConfig.WebData).length <= 0) {
                this.ProcessConfigure.ProcessConfig.WebData = {
                  LineType: 'fluid',
                  ShowLines: true,
                  ShowLineLabels: false,
                  StageSize: 'middle',
                  LineSize: 4
                };
              }
              this.getStageReturns();
              resolve(Result);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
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
    SetProcessDefaultVersion.Payload.Type = 'WFM.SetProcessDefaultVersion';
    SetProcessDefaultVersion.Payload.Payload = {
      Name, Version
    };
    this.ws.sendMessage(SetProcessDefaultVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === SetProcessDefaultVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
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
    EnableWfmProcesses.Payload.Type = 'WFM.EnableProcess';
    EnableWfmProcesses.Payload.Payload = {
      Name, Version, Enable
    };
    this.ws.sendMessage(EnableWfmProcesses, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === EnableWfmProcesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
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
    LockWfmProcesses.Payload.Type = 'WFM.LockProcessVersion';
    LockWfmProcesses.Payload.Payload = {
      Name, Version
    };
    this.ws.sendMessage(LockWfmProcesses, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === LockWfmProcesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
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
    UnLockWfmProcessVersion.Payload.Type = 'WFM.UnLockProcessVersion';
    UnLockWfmProcessVersion.Payload.Payload = {
      Name, Version
    };
    this.ws.sendMessage(UnLockWfmProcessVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UnLockWfmProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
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
    SetWfmProcessDescription.Payload.Type = 'WFM.SetProcessDescription';
    SetWfmProcessDescription.Payload.Payload = {
      Name, Description
    };
    this.ws.sendMessage(SetWfmProcessDescription, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === SetWfmProcessDescription.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Сохранить конфигурацию указанной версии процесса в файле экспорта данных (Base64 string)
  saveFileProcessVersion(Process) {
    const SaveWfmProcessVersion = new Request();
    SaveWfmProcessVersion.CorrelationId = 'SaveWfmProcessVersion_' + ((Math.random() * (999)).toString());
    SaveWfmProcessVersion.Payload.Type = 'WFM.SaveProcessVersion';
    SaveWfmProcessVersion.Payload.Payload = {
      Name: Process.Name,
      Version: Process.Version,
      ProcessConfig: Process.ProcessConfig
    };
    this.ws.sendMessage(SaveWfmProcessVersion, true);
    const sub = this.ws.messages.subscribe(result => {
      if (result.CorrelationId === SaveWfmProcessVersion.CorrelationId) {
        if (result.Type === 'Response') {
          const {Payload: {Result, ResultCode}} = result;
          if (ResultCode === 'Success') {
            const Mime = 'application/octet-stream';
            const a = document.createElement('a');
            a.href = 'data:' + Mime + ';base64,' + Result['B64Data'];
            a.download = Process.Name + ' (' + Process.Version + ').wpd';
            a.click();
          }
        }
        sub.unsubscribe();
      }
    });
  }

  // Загрузить версию процесса, из dump данных формируем конфигурацию
  loadProcessVersionFile(event) {
    this.app.onFileHandler('browse', event).then(fileList => {
      this.loadProcessVersion(fileList[0]['Body']).then(process => {
        this.lineRemove();
        this.ProcessConfigure['Saved'] = false;
        this.ProcessConfigure.ProcessConfig = process['ProcessConfig'];
        if (!this.ProcessConfigure.ProcessConfig.WebData) {
          this.ProcessConfigure.ProcessConfig.WebData = {
            LineType: 'grid',
            ShowLines: true,
            ShowLineLabels: false,
            StageSize: 'middle',
            LineSize: 4
          };
        }
        this.getStageReturns();
        setTimeout(() => {
          this.lineCreate();
        }, 100);
      });
    });
  }

  loadProcessVersion(B64Data): Promise<Process> {
    const LoadProcessVersion = new Request();
    LoadProcessVersion.CorrelationId = 'LoadWfmProcessVersion_' + ((Math.random() * (999)).toString());
    LoadProcessVersion.Payload.Type = 'WFM.LoadProcessVersion';
    LoadProcessVersion.Payload.Payload = {
      B64Data
    };
    this.ws.sendMessage(LoadProcessVersion, true);
    return new Promise<Process>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === LoadProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Сохранить конфигурацию как новую версию процесса
  storeProcessNewVersion(Process: Process) {
    const dialog = this.app.dialogue('InputRequest', 'sd_card', 'Save as...', 'New version');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const version = dialog.componentInstance.InputRequest;
        let canSave = true;
        this.ProcessConfigure.Versions.forEach(item => {
          if (item.Version === version) {
            canSave = false;
          }
        });
        if (canSave) {
          let newProcess = Process;
          newProcess.Version = version;
          newProcess.Locked = false;
          newProcess.Enable = true;
          this.storeProcessVersion(newProcess).then(resolve => {
            if (resolve === 'Success') {
              const newVersion = {
                Version: newProcess.Version,
                MaxPriority: newProcess.MaxPriority,
                Locked: false,
                IsDefault: false,
                Enable: true
              } as ProcessVersion;
              this.ProcessConfigure.Versions.push(newVersion);
              this.ProcessConfigure.Versions.sort((a, b) => {
                if (a.Version > b.Version) {
                  return -1;
                }
                if (a.Version < b.Version) {
                  return 1;
                }
              });
              this.ProcessConfigure = newProcess;
              this.ProcessConfigureName = newProcess.Name + ' - ' + newProcess.Version;
            }
          });
        } else {
          this.storeProcessNewVersion(Process);
          this.app.say('warn', 'Version "' + version + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  // Сохранить конфигурацию указанной версии процесса
  storeProcessVersion(Process: Process): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessVersionStore, {
        Name: Process.Name,
        Version: Process.Version,
        MaxPriority: Process.MaxPriority,
        Enable: Process.Enable,
        ProcessConfig: Process.ProcessConfig,
        LastModifyTimeStamp: Process.ModifyTimeStamp
      }).then(Result => {
        this.app.say('accent', 'Saved Success, Resetting Cache...');
        this.PROCESSES_DATA.forEach(item => {
          item.Versions.forEach(version => {
            if (version.Version === Process.Version) {
              version.MaxPriority = Process.MaxPriority;
            }
          });
        });
        if (this.ProcessConfigure) {
          this.ProcessConfigure.ModifyTimeStamp = Result.ModifyTimestamp;
        }
        this.resetWfmCache();
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });

    // const StoreWfmProcessVersion = new Request();
    // StoreWfmProcessVersion.CorrelationId = 'StoreWfmProcessVersion_' + ((Math.random() * (999)).toString());
    // StoreWfmProcessVersion.Payload.Type = 'WFM.StoreProcessVersion';
    // StoreWfmProcessVersion.Payload.Payload = {
    //   Name: Process.Name,
    //   Version: Process.Version,
    //   MaxPriority: Process.MaxPriority,
    //   Enable: Process.Enable,
    //   ProcessConfig: Process.ProcessConfig,
    //   LastModifyTimeStamp: Process.ModifyTimeStamp
    // };
    // return new Promise<string>((resolve, reject) => {
    //   this.ws.sendMessage(StoreWfmProcessVersion, true);
    //   const sub = this.ws.messages.subscribe(result => {
    //     if (result.CorrelationId === StoreWfmProcessVersion.CorrelationId) {
    //       if (result.Type === 'Response') {
    //         const {Payload: {Result, ResultCode}} = result;
    //         if (ResultCode === 'Success') {
    //           this.app.say('accent', 'Saved ' + ResultCode);
    //           this.PROCESSES_DATA.forEach(item => {
    //             item.Versions.forEach(version => {
    //               if (version.Version === Process.Version) {
    //                 version.MaxPriority = Process.MaxPriority;
    //               }
    //             });
    //           });
    //           if (this.ProcessConfigure) {
    //             this.ProcessConfigure.ModifyTimeStamp = Result.ModifyTimestamp;
    //           }
    //           resolve(ResultCode);
    //         }
    //       } else {
    //         reject(JSON.stringify(result.Payload, null, 2));
    //       }
    //       sub.unsubscribe();
    //     }
    //   });

  }

  // Создать процесс в БД
  createProcess(Name: string, Description: string): Promise<Process> {
    return new Promise<Process>((resolve, reject) => {
      this.ws.Command('WFM.Process.Add', {
        Name, Description
      }).then(result => {
        this.app.say('accent', 'Process Created');
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });

    // return new Promise<Process>((resolve, reject) => {
    //   const sub = this.ws.messages.subscribe(result => {
    //     if (result.CorrelationId === CreateProcess.CorrelationId) {
    //       if (result.Type === 'Response') {
    //         const {Payload: {Result, ResultCode}} = result;
    //         if (ResultCode === 'Success') {
    //           this.app.say('accent', ResultCode);
    //           resolve(Result);
    //         } else {
    //           reject(JSON.stringify(result.Payload.Error, null, 2));
    //         }
    //       }
    //       sub.unsubscribe();
    //     }
    //   });
    // });
  }

  // Создать версию процесса в БД
  createProcessVersion(Name: string, Version: string): Promise<ProcessVersion> {
    const CreateProcessVersion = new Request();
    CreateProcessVersion.CorrelationId = 'CreateWfmProcessVersion' + ((Math.random() * (999)).toString());
    CreateProcessVersion.Payload.Type = 'WFM.CreateProcessVersion';
    CreateProcessVersion.Payload.Payload = {
      Name, Version
    };
    this.ws.sendMessage(CreateProcessVersion, true);
    return new Promise<ProcessVersion>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === CreateProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Экспортировать процессы
  ExportProcesses(OnlyDefault?: boolean, LastModifyTimeStamp?: string, Names?: string[]) {
    const ExportProcesses = new Request();
    ExportProcesses.CorrelationId = 'ExportProcesses_' + ((Math.random() * (999)).toString());
    ExportProcesses.Payload.Type = 'WFM.ExportProcesses';
    ExportProcesses.Payload.Payload = {
      Names: Names ? Names : null,
      LastModifyTimeStamp: LastModifyTimeStamp ? LastModifyTimeStamp : null,
      OnlyDefault: OnlyDefault ? OnlyDefault : null,
    };
    this.ws.sendMessage(ExportProcesses, true);
    const sub = this.ws.messages.subscribe(result => {
      if (result.CorrelationId === ExportProcesses.CorrelationId) {
        if (result.Type === 'Response') {
          const {Payload: {Result, ResultCode}} = result;
          if (ResultCode === 'Success') {
            const Mime = 'application/octet-stream';
            const a = document.createElement('a');
            a.href = 'data:' + Mime + ';base64,' + Result['B64Data'];
            a.download = 'Export Processes from ' + new Date(result.TimeStamp).toLocaleString() + '.wpf';
            a.click();
          }
        }
        sub.unsubscribe();
      }
    });
  }

  // Получить список всех релизов
  GetReleases(): Promise<ReleaseInfo[]> {
    return new Promise<ReleaseInfo[]>((resolve, reject) => {
      this.ws.Command('WFM.GetReleases', {}).then(result => {
        resolve(result.Releases);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новый релиз
  CreateRelease(ReleaseVersion: number, IsPath: boolean, ProcessNames: string[]) {
    this.ws.Command('WFM.CreateRelease', {
      ReleaseVersion, IsPath, ProcessNames
    }).then(result => {
      const Mime = 'application/octet-stream';
      const a = document.createElement('a');
      a.href = 'data:' + Mime + ';base64,' + result['B64Data'];
      a.download = result['FileName'];
      a.click();
    });
  }

  // Получить файл существующего релиза
  GetReleaseFile(ReleaseName: string) {
    this.ws.Command('WFM.GetReleaseFile', {
      ReleaseName
    }).then(result => {
      const Mime = 'application/octet-stream';
      const a = document.createElement('a');
      a.href = 'data:' + Mime + ';base64,' + result['B64Data'];
      a.download = result['FileName'];
      a.click();
    });
  }

  // Удалить существующий релиз
  DeleteRelease(ReleaseName: string) {
    this.ws.Command('WFM.DeleteRelease', {
      ReleaseName
    }).then(() => {

    });
  }

  // Удалить конфигурацию всех версий процесса из БД
  removeProcess(Name: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('WFM.RemoveProcess', {Name}).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить конфигурацию указанной версии процесса из БД
  removeProcessVersion(Name: string, Version: string): Promise<string> {
    const RemoveProcessVersion = new Request();
    RemoveProcessVersion.CorrelationId = 'RemoveWfmProcessVersion_' + ((Math.random() * (999)).toString());
    RemoveProcessVersion.Payload.Type = 'WFM.RemoveProcessVersion';
    RemoveProcessVersion.Payload.Payload = {
      Name, Version
    };
    this.ws.sendMessage(RemoveProcessVersion, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === RemoveProcessVersion.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode}} = result;
            resolve(ResultCode);
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Проверка скрипта
  validateScript(ScriptType: string, Text: string) {
    this.ws.Command('WFM.ValidateScript', {
      ScriptType, Text
    }).then(() => {
      this.app.say('accent', ScriptType + ' Success');
    });
  }

  // Проверка процесса
  validateProcess(Process: Process) {
    this.ws.Command('WFM.ValidateProcess', {
      Name: Process.Name,
      Version: Process.Version,
      MaxPriority: Process.MaxPriority,
      Enable: Process.Enable,
      ProcessConfig: Process.ProcessConfig,
      LastModifyTimeStamp: Process.ModifyTimeStamp
    }).then(() => {
      this.app.say('accent', Process.Name + ' Success');
    });
  }

  // Добавить шаг процесса
  addStage(type: string) {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add New Stage ' + type, 'Stage name');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const name = dialog.componentInstance.InputRequest;
        let canAdd = true;
        Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(stageName => {
          if (stageName === name) {
            canAdd = false;
          }
        });
        if (canAdd) {
          let newStage;
          switch (type) {
            case 'Transform' : {
              newStage = {
                Type: type,
                Script: '',
                WebData: {
                  Position: {x: 1000, y: -1000}
                }
              };
              break;
            }
            case 'Command' : {
              newStage = {
                Type: type,
                CommandName: '',
                MakeCommandPayloadScript: '',
                Script: '',
                WebData: {
                  Position: {x: 1000, y: -1000}
                }
              };
              break;
            }
            case 'Event' : {
              newStage = {
                Type: type,
                EventName: '',
                NextStageName: '',
                MakeEventPayloadScript: '',
                WebData: {
                  Position: {x: 1000, y: -1000}
                }
              };
              break;
            }
            case 'SubStart' : {
              newStage = {
                Type: type,
                Script: '',
                ProcessName: '',
                ProcessVersion: '',
                MakeInitParamScript: '',
                WebData: {
                  Position: {x: 1000, y: -1000}
                }
              };
              break;
            }
            case 'Final' : {
              newStage = {
                Type: type,
                MakeResultPayloadScript: '',
                WebData: {
                  Position: {x: 1000, y: -1000}
                }
              };
              break;
            }
          }
          const stages = {};
          stages[name] = newStage;
          this.ProcessConfigure.ProcessConfig.Stages[name] = newStage;
          this.ProcessConfigure['Saved'] = false;
          this.getStageReturns();
          setTimeout(() => {
            this.lineCreate();
          }, 100);
        } else {
          this.addStage(type);
          this.app.say('warn', 'Stage named "' + name + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  // Копировать шаг процесса
  copyStage(stageName: string, stage: object) {
    const dialog = this.app.dialogue('InputRequest', 'content_copy', 'Clone Stage ' + stageName, 'New Stage name');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const name = dialog.componentInstance.InputRequest;
        let canAdd = true;
        Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(stageName => {
          if (stageName === name) {
            canAdd = false;
          }
        });
        if (canAdd) {
          const newStage = {};
          Object.keys(stage).forEach(key => {
            newStage[key] = stage[key];
          });
          newStage['WebData'] = {
            Position: {x: 1000, y: -1000}
          };
          this.ProcessConfigure.ProcessConfig.Stages[name] = newStage;
          this.ProcessConfigure['Saved'] = false;
          this.getStageReturns();
          setTimeout(() => {
            this.lineCreate();
          }, 100);
        } else {
          this.copyStage(stageName, stage);
          this.app.say('warn', 'Stage named "' + name + '" already exists', 100, undefined, undefined, 'OK');
        }
      }
    });
  }

  // Изменить имя шага процесса
  renameStage(newName: string, oldName: string) {
    let canRename = true;
    Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(stageName => {
      if (stageName === newName) {
        canRename = false;
        this.app.say('warn', 'Error: Name already exists');
      }
    });
    if (oldName !== newName && newName.length > 0 && canRename) {
      Object.defineProperty(this.ProcessConfigure.ProcessConfig.Stages, newName,
        Object.getOwnPropertyDescriptor(this.ProcessConfigure.ProcessConfig.Stages, oldName));
      delete this.ProcessConfigure.ProcessConfig.Stages[oldName];

      Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(item => {
        const regexp = RegExp('return\\s+"(.*)"', 'g') as any;
        const script = this.ProcessConfigure.ProcessConfig.Stages[item].Script;
        if (this.ProcessConfigure.ProcessConfig.Stages[item].Type === 'Event' && this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName === oldName) {
          this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName = newName;
          this.changeArrows(item, oldName, newName);
        }
        if (script !== undefined) {
          [...script.matchAll(regexp)].forEach(returns => {
            if (returns[1] === oldName) {
              this.ProcessConfigure.ProcessConfig.Stages[item].Script = script.replaceAll(returns[0], `return "${newName}"`);
              this.changeArrows(item, oldName, newName);
            }
          });
        }
      });
      if (this.ProcessConfigure.ProcessConfig.StartupStageName === oldName) {
        this.ProcessConfigure.ProcessConfig.StartupStageName = newName;
      }
      this.StageConfigure = newName;
      this.ProcessConfigure['Saved'] = false;
    } else if (newName.length <= 0) {
      this.app.say('warn', 'Error: Name cannot be null');
    }
  }

  changeArrows(item, oldName, newName) {
    if (this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows[oldName]) {
      Object.defineProperty(this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows, newName,
        Object.getOwnPropertyDescriptor(this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows, oldName));
      delete this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows[oldName];
    }
  }

  // Редактировать шаг проесса
  editStage(stage: string) {
    this.StageConfigure = stage;
    this.Stage = this.ProcessConfigure.ProcessConfig.Stages[stage];
    this.getStageReturns();
    this.app.navigate('/home/wfm/configurator/' + this.ProcessConfigureName.replace(/\s/g, '') + '/stage', stage);
    this.update.next('update');
  }

  // Установить старотовый шаг
  setStartupStage(stage: string) {
    this.ProcessConfigure.ProcessConfig.StartupStageName = stage;
    this.getStageReturns();
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }

  // Удалить шаг
  deleteStage(stage: string) {
    delete this.ProcessConfigure.ProcessConfig.Stages[stage];
    this.getStageReturns();
    if (this.ProcessList) {
      this.editStage(this.ProcessConfigure.ProcessConfig.StartupStageName);
    }
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }

  // Получить все ретурны шага
  getStageReturns() {
    Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(item => {
      if (!this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Position) {
        this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Position = {x: 0, y: 0};
      }
      switch (this.ProcessConfigure.ProcessConfig.Stages[item].Type) {
        case 'Final' : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#F6511D';
          break;
        }
        case 'SubStart' : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#0089ED';
          break;
        }
        case 'Event' : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#FCA6ED';
          break;
        }
        case 'Command' : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#0FD334';
          break;
        }
        case 'Transform' : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#0F8B8D';
          break;
        }
        default : {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#50514F';
        }
      }
      if (this.ProcessConfigure.ProcessConfig.StartupStageName === item) {
        this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Color = '#5CADD5';
      }
      const regexp = RegExp('return\\s+"(.*)"', 'g') as any;
      const script = this.ProcessConfigure.ProcessConfig.Stages[item].Script;
      if (script !== undefined) {
        this.ProcessConfigure.ProcessConfig.Stages[item].Return = new Array<string>();
        [...script.matchAll(regexp)].forEach(returns => {
          if (returns[1].length > 0) {
            this.ProcessConfigure.ProcessConfig.Stages[item].Return.push(returns[1]);
            const find = this.ProcessConfigure.ProcessConfig.Stages[item].Return.indexOf(returns[1]);
            if (find === -1) {
              this.ProcessConfigure.ProcessConfig.Stages[item].Return.push(returns[1]);
            }
          }
        });
      } else if (this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName) {
        this.ProcessConfigure.ProcessConfig.Stages[item].Return = new Array<string>();
        this.ProcessConfigure.ProcessConfig.Stages[item].Return.push(this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName);
      }
      if (this.ProcessConfigure.ProcessConfig.Stages[item].Return) {
        if (!this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows) {
          this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows = {};
        }
        this.ProcessConfigure.ProcessConfig.Stages[item].Return.forEach(name => {
          if (!this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows[name]) {
            this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows[name] = {
              LineIn: 'top',
              LineOut: 'auto'
            };
          }
        });
        const arrowRemove = Object.keys(this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows).filter(i =>
          !this.ProcessConfigure.ProcessConfig.Stages[item].Return.includes(i));
        delete this.ProcessConfigure.ProcessConfig.Stages[item].WebData.Arrows[arrowRemove];
      }
    });
  }

  // Создать линию
  lineCreate() {
    this.lineRemove();
    if (this.ProcessConfigure) {
      LeaderLine.positionByWindowResize = true;
      Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(key => {
        if (this.ProcessConfigure.ProcessConfig.Stages[key].Return) {
          this.ProcessConfigure.ProcessConfig.Stages[key].Return.forEach(end => {
            if (this.ProcessConfigure.ProcessConfig.Stages[end]) {
              const showLabels = this.ProcessConfigure.ProcessConfig.WebData.ShowLineLabels;
              const startColor = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Color;
              const endColor = this.ProcessConfigure.ProcessConfig.Stages[end].WebData.Color;
              const lineOut = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].LineOut;
              const lineIn = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].LineIn;
              const lineType = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].LineType;
              const lineSize = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].LineSize;
              const plugSize = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].PlugSize;
              const dash = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].Dash;
              const linePlug = this.ProcessConfigure.ProcessConfig.Stages[key].WebData.Arrows[end].LinePlug;
              const startObj = document.getElementById(key);
              const endObj = document.getElementById(end);
              let startPlug;
              let endPlug;
              if (linePlug === 'Excretion') {
                startPlug = 'square';
                endPlug = 'arrow2';
              } else if (linePlug === 'Specify') {
                startPlug = 'behind';
                endPlug = 'hand';
              }
              if (startObj && endObj) {
                const line = new LeaderLine(startObj, endObj, {
                  hide: !this.ProcessConfigure.ProcessConfig.WebData.ShowLines,
                  startPlugColor: startColor,
                  endPlugColor: endColor,
                  gradient: true,
                  startPlug: startPlug ? startPlug : 'disc',
                  startPlugSize: plugSize ? plugSize : 0.8,
                  endPlug: endPlug ? endPlug : 'arrow1',
                  endPlugSize: plugSize ? plugSize : 0.8,
                  path: lineType ? lineType : this.ProcessConfigure.ProcessConfig.WebData.LineType,
                  size: lineSize ? lineSize : this.ProcessConfigure.ProcessConfig.WebData.LineSize,
                  startSocket: lineOut ? lineOut : 'auto',
                  endSocket: lineIn ? lineIn : 'auto',
                  dash: dash ? {animation: true} : false,
                  positionByWindowResize: false,
                  startLabel: showLabels ? LeaderLine.pathLabel(
                    {
                      text: this.ProcessConfigure.ProcessConfig.Stages[key].Type,
                      color: startColor,
                      outlineColor: '#ffffff00',
                      fontSize: '12px'
                    }) : null,
                  middleLabel: showLabels ? LeaderLine.pathLabel(
                    {
                      text: end,
                      color: endColor,
                      outlineColor: '#ffffff00',
                      fontSize: '12px'
                    }) : null,
                  endLabel: showLabels ? LeaderLine.pathLabel(
                    {
                      text: this.ProcessConfigure.ProcessConfig.Stages[end].Type,
                      color: endColor,
                      outlineColor: '#ffffff00',
                      fontSize: '12px'
                    }) : null,
                });
                const element = document.querySelector('.leader-line:last-of-type');
                this.Lines.push({Element: element, Line: line});
              }
            }
          });
        }
      });
    }
    const updateInterval = setInterval(() => {
      this.linesUpdate();
    });
    setTimeout(() => {
      // this.Lines.forEach(item => {
      //   document.getElementById('wrapper').appendChild(item.Element);
      // })
      clearInterval(updateInterval);
      // this.linesUpdate();
    }, 500);

  }

  // Обновить позиции всех линий
  linesUpdate() {
    this.Lines.forEach(item => {
      item.Line.position();
    });
  }

  // Показать/Скрыть линии
  lineHideShow() {
    this.Lines.forEach(item => {
      if (this.ProcessConfigure.ProcessConfig.WebData.ShowLines) {
        item.Line.show('draw');
      } else {
        item.Line.hide('fade');
      }
    });
  }

  // Удалить все линии
  lineRemove() {
    this.Lines.forEach(item => {
      // document.body.appendChild(item.Element);
      item.Line.remove();
    });
    this.Lines = new Array<any>();
  }

  // Обновить позицию шага
  setStagePosition(key, config) {
    const offsetX = document.getElementById('boundary').offsetWidth - 220;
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
  }

  ProcessListView(select) {
    this.ProcessList = select.value;
    this.app.setStorage('ConfigureView', select.value);
    setTimeout(() => {
      if (!this.ProcessList) {
        this.lineCreate();
      } else {
        this.lineRemove();
        this.editStage(this.ProcessConfigure.ProcessConfig.StartupStageName);
      }
    });
  }

  resetWfmCommandCache(): void {
    this.ws.Command('WFM.ResetCommandCache', {}).then().catch();
  }

  resetWfmCache(): void {
    this.ws.Command('WFM.ResetCache', {}).then(() => {
      setTimeout(() => {
        this.app.say('accent', 'WFM Cache Cleared');
      }, 500);
    }).catch();
  }

  // endregion

  // region WFM Viewer

  // Получить список мануальных процессов WFM
  GetViewProcesses(Type: string, StartProcessId?, Count?: number, Filtered?: boolean): Promise<ViewProcess[]> {
    const GetViewProcesses = new Request();
    GetViewProcesses.Payload.Payload = {
      StartProcessId,
      Count: Count,
      Filters: Filtered ? this.ProcessFilters : null
    };
    switch (Type) {
      case 'Manual': {
        GetViewProcesses.CorrelationId = 'GetManualProcesses_' + ((Math.random() * (999)).toString());
        GetViewProcesses.Payload.Type = 'WFM.GetManualProcesses';
        break;
      }
      case 'Idle': {
        GetViewProcesses.CorrelationId = 'GetIdleProcesses_' + ((Math.random() * (999)).toString());
        GetViewProcesses.Payload.Type = 'WFM.GetIdleProcesses';
        break;
      }
      case 'Corrupted': {
        GetViewProcesses.CorrelationId = 'GetCorruptedProcesses_' + ((Math.random() * (999)).toString());
        GetViewProcesses.Payload.Type = 'WFM.GetCorruptedProcesses';
        GetViewProcesses.Payload.Payload = {
          TimeStamp: StartProcessId,
          Count,
          Filters: null
        };
        break;
      }
      case 'Completed': {
        GetViewProcesses.CorrelationId = 'GetCompletedProcesses_' + ((Math.random() * (999)).toString());
        GetViewProcesses.Payload.Type = 'WFM.GetCompletedProcesses';
        break;
      }
    }
    this.ws.sendMessage(GetViewProcesses, true);
    return new Promise<ViewProcess[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetViewProcesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              if (!Filtered) {
                switch (Type) {
                  case 'Manual': {
                    this.ManualCount = Result.TotalCount;
                    break;
                  }
                  case 'Idle': {
                    this.IdleCount = Result.TotalCount;
                    break;
                  }
                  case 'Corrupted': {
                    this.CorruptedCount = Result.TotalCount;
                    break;
                  }
                  case 'Completed': {
                    this.CompletedCount = Result.TotalCount;
                    break;
                  }
                }
              }
              Result.Processes.forEach((item: ViewProcess) => {
                if (item.StatusTimeStamp) {
                  item.StatusTimeStamp = new Date(item.StatusTimeStamp).toLocaleString();
                }
                if (item.RegisterTimestamp && item.EndTimestamp) {
                  let elapsed = new Date(item.EndTimestamp).getTime() - new Date(item.RegisterTimestamp).getTime();
                  item.Elapsed = (elapsed / 1000); // this.elapse(elapsed);
                }
                if (item.RegisterTimestamp) {
                  item.RegisterTimestamp = new Date(item.RegisterTimestamp).toLocaleString();
                }
                if (item.EndTimestamp) {
                  item.EndTimestamp = new Date(item.EndTimestamp).toLocaleString();
                }
                if (item.TimeStamp) {
                  item['LocalTimeStamp'] = new Date(item.TimeStamp).toLocaleString();
                }
                switch (item.Priority) {
                  case 3: {
                    item.Priority = 'Very low';
                    break;
                  }
                  case 4: {
                    item.Priority = 'Low';
                    break;
                  }
                  case 5: {
                    item.Priority = 'Normal';
                    break;
                  }
                  case 6: {
                    item.Priority = 'High';
                    break;
                  }
                  case 7: {
                    item.Priority = 'Very high';
                    break;
                  }
                  case 9: {
                    item.Priority = 'Real time';
                    break;
                  }
                }
              });
              resolve(Result.Processes);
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

  GetCompletedProcessFilters(): Promise<FilterInfo[]> {
    return new Promise<FilterInfo[]>((resolve, reject) => {
      this.ws.Command('WFM.GetCompletedProcessFilters', {}).then(result => {
        resolve(result.FilterInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить детальную информаию по мануальному процессу
  GetProcessDetail(Type: string, ProcessId: number, TimeStamp?: string): Promise<ProcessInfo> {
    const GetProcessDetail = new Request();
    GetProcessDetail.Payload.Payload = {
      ProcessId
    };
    switch (Type) {
      case 'Manual': {
        GetProcessDetail.CorrelationId = 'GetManualProcessDetail_' + ((Math.random() * (999)).toString());
        GetProcessDetail.Payload.Type = 'WFM.GetManualProcessDetail';
        break;
      }
      case 'Idle': {
        GetProcessDetail.CorrelationId = 'GetIdleProcessDetail_' + ((Math.random() * (999)).toString());
        GetProcessDetail.Payload.Type = 'WFM.GetIdleProcessDetail';
        break;
      }
      case 'Corrupted': {
        GetProcessDetail.CorrelationId = 'GetCorruptedProcessDetail_' + ((Math.random() * (999)).toString());
        GetProcessDetail.Payload.Type = 'WFM.GetCorruptedProcessDetail';
        GetProcessDetail.Payload.Payload = {
          ProcessId,
          TimeStamp
        };
        break;
      }
      case 'Completed': {
        GetProcessDetail.CorrelationId = 'GetCompletedProcessDetail_' + ((Math.random() * (999)).toString());
        GetProcessDetail.Payload.Type = 'WFM.GetCompletedProcessDetail';
        break;
      }
    }
    this.ws.sendMessage(GetProcessDetail, true);
    return new Promise<ProcessInfo>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetProcessDetail.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              const Stages = [];
              Result.ProcessInfo.RegisterTimestamp = new Date(Result.ProcessInfo.RegisterTimestamp).toLocaleString();
              const Elders = {
                Type: 'Obsolete',
                Name: 'Obsolete stages',
                Childes: new Array<StageData>(),
              } as StageData;
              Elders['Older'] = true;
              let NextStage = Result.ProcessInfo.StartupStageIndex;
              Result.ProcessInfo.Stages.forEach((stage: StageData) => {
                if (stage.Type === 'SubStart') {
                  stage.Childes = new Array<StageData>();
                  Result.ProcessInfo.Stages.forEach((item: StageData) => {
                    if (stage.Index === item.ParentIndex) {
                      stage.Childes.push(item);
                    }
                  });
                  stage.Childes.forEach((Child) => {
                    Result.ProcessInfo.Stages.forEach((item: StageData, i) => {
                      if (Child.Index === item.Index && item.Type !== 'SubStart') {
                        Result.ProcessInfo.Stages.splice(i, 1);
                      }
                    });
                  });
                }
                if (NextStage !== stage.Index) {
                  stage['Older'] = true;
                  if (!stage.ParentIndex) {
                    Elders.Childes.push(stage);
                  }
                } else {
                  if (stage.ParentIndex && stage.NextStageIndex && stage.ParentIndex === stage.NextStageIndex) {
                    NextStage = Result.ProcessInfo.Stages[stage.ParentIndex - 1].NextStageIndex;
                  } else {
                    NextStage = stage.NextStageIndex;
                  }
                  if (!stage.ParentIndex) {
                    Stages.push(stage);
                  }
                }
              });
              if (Elders.Childes.length > 0) {
                Elders.Index = Elders.Childes.length;
                Stages.unshift(Elders);
              }
              Result.ProcessInfo.Stages = Stages;


              // let Stages = new Array<StageData>();
              // const older = {
              //   Type: 'Obsolete',
              //   Name: 'Obsolete stages',
              //   Childes: new Array<StageData>()
              // } as StageData;
              // older['Older'] = true;
              // const old = new Array<StageData>();
              // Result.ProcessInfo.RegisterTimestamp = new Date(Result.ProcessInfo.RegisterTimestamp).toLocaleString();
              // let NextStage = Result.ProcessInfo.StartupStageIndex;
              // Result.ProcessInfo.Stages.forEach((stage: StageData) => {
              //   // console.log(NextStage);
              //   if (!stage.Elapsed) {
              //     let elapsed = new Date(result.TimeStamp).getTime() - new Date(stage.BeginTimeStamp).getTime();
              //     stage.Elapsed = '~ ' + (elapsed / 1000); // this.elapse(elapsed);
              //   }
              //   if (NextStage !== stage.Index) {
              //     stage['Older'] = true;
              //     old.push(stage);
              //   } else if (NextStage === stage.Index) {
              //     if (!stage.ParentIndex) {
              //       NextStage = stage.SubStartIndex ? stage.SubStartIndex : stage.NextStageIndex;
              //       Stages.push(stage);
              //     } else {
              //       Stages.forEach((SubStage: StageData) => {
              //         if (stage.ParentIndex === SubStage.Index) {
              //           if (!SubStage.Childes) {
              //             SubStage.Childes = new Array<StageData>();
              //           }
              //           NextStage = stage.NextStageIndex;
              //           if (stage.ParentIndex === stage.NextStageIndex) {
              //             NextStage = Result.ProcessInfo.Stages[stage.ParentIndex - 1].NextStageIndex;
              //           }
              //           SubStage.Childes.push(stage);
              //         }
              //       });
              //     }
              //   }
              // });
              // old.forEach((stage: StageData) => {
              //   if (!stage.ParentIndex) {
              //     older.Childes.push(stage);
              //   } else {
              //     older.Childes.forEach((SubStage: StageData) => {
              //       if (stage.ParentIndex === SubStage.Index) {
              //         if (!SubStage.Childes) {
              //           SubStage.Childes = new Array<StageData>();
              //         }
              //         SubStage.Childes.push(stage);
              //       }
              //     });
              //     Stages.forEach((Stage: StageData) => {
              //       if (Stage.Childes) {
              //         Stage.Childes.forEach((SubStage: StageData) => {
              //           if (stage.ParentIndex === SubStage.Index) {
              //             if (!SubStage.Childes) {
              //               SubStage.Childes = new Array<StageData>();
              //             }
              //             SubStage.Childes.push(stage);
              //           }
              //         });
              //       }
              //     });
              //   }
              // });
              // older.Index = old.length;
              // if (older.Childes.length > 0) {
              //   Stages.unshift(older);
              // }
              // // console.log(older);
              // // console.log(old);
              // // console.log(Stages);
              // Result.ProcessInfo.Stages = Stages;
              resolve(Result.ProcessInfo);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  RestartProcess(ProcessId: number, StageIndex: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMRestartProcess, {ProcessId, StageIndex}).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  elapse(elapsed): string {
    let d, h, m, s;
    s = Math.floor(elapsed / 1000);
    console.log('s', s);
    m = Math.floor(s / 60);
    s = s % 60;
    h = Math.floor(m / 60);
    m = m % 60;
    d = Math.floor(h / 24);
    h = h % 24;

    function pad(n) {
      return n < 10 ? '0' + n : n;
    }

    return pad(d) + '.' + pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  // endregion
}
