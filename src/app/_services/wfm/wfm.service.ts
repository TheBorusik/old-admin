import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {Command} from '../web-socket/socket-model';
import {AppService} from '../app/app.service';
import {LeaderLine} from 'src/assets/leader-line.js';
import {Branch} from "../../_components/root/system/releases/add-system-dialog/add-system-dialog.component";
import {
  foregroundColors
} from "../../_components/root/work-flow-machine/configurator/process/stage/monaco-editor-conf/custom-rules";
import {MatDialog} from "@angular/material/dialog";
import {
  EditModelDialogComponent
} from "../../_components/root/work-flow-machine/configurator/process/edit-model-dialog/edit-model-dialog.component";
import {
  EditClassDialogComponent, EditClassDialogComponentData
} from "../../_components/root/work-flow-machine/configurator/process/edit-class-dialog/edit-class-dialog.component";
import {DiagnosticModel} from "../../_components/app-dialog/app-dialog.component";
import {
  FullCodeEditDialogComponent, FullCodeEditDialogComponentData
} from "../../_components/root/work-flow-machine/configurator/process/full-code-edit-dialog/full-code-edit-dialog.component";
import {Subject} from "rxjs";
import {Catalog} from "../../_components/root/work-flow-machine/configurator/configurator.component";
import {
  EditGlobalModelsDialogComponent, EditGlobalModelsDialogComponentData,
  GlobalModel
} from "../../_components/root/work-flow-machine/configurator/process/edit-global-models-dialog/edit-global-models-dialog.component";

export interface ProcessVersion {
  ModifyTimeStamp?: any;
  LastModifyTimeStamp?: any;
  ProcessConfig?: any;
  Enable: boolean;
  Locked: boolean;
  IsDefault: boolean;
  MaxPriority: number;
  Version: string;
}

export interface Process {
  SyntaxErrors: string

  Saved?: boolean;
  Edited?: boolean;
  isDisabled?: boolean;
  isEnabled?: boolean;
  Name: string;
  Description: string;
  DefaultVersion: string;
  Versions: [ProcessVersion];
  Enable: boolean;
  EnableRelease: boolean;
  Locked: boolean;
  MaxPriority: number;
  Version: string;
  Type: ProcessTypes;
  ModifyTimeStamp: string;
  LastModifyTimeStamp: string;
  ProcessConfig: ProcessAssembly

}

export interface ProcessAssembly {

  Category: string;
  Name: string;
  TypeName: string;
  Usings: string[],
  Namespace: string,
  InitObject: CodeModel,
  Context: CodeModel,
  ProcessResult: CodeModel,
  Models: CodeModel[],
  Startup: string,
  Stages: StageModel[],
  WebData: WebData
}

export type CRUDStageModel = {
  Model: string;
  Action: string
}

export type CommandStageModel = {
  CommandName: string;
}

export type SubStageModel = {
  ProcessName: string;
  ProcessTypeName: string
}
export type EventStageModel = {
  EventName: string;
}

export type TransformStageModel = {};
export type FinalStageModel = {};


export type StageModelProperties =
  CRUDStageModel
  | CommandStageModel
  | SubStageModel
  | EventStageModel
  | TransformStageModel
  | FinalStageModel

export type StageModel = {
  DisplayName: string
  Name: string
  Type: string
  GetData: string
  GetNextStage: string
  GetErrorNextStage: string
  Properties: StageModelProperties
  ReturnStages: string[]
}

export interface ReturnStage {
  Name: string
  State: 'SUCCESS' | 'FAILED'
}

export interface CodeModel {
  Name: string;
  Body: string
}


export interface ProcessModel extends Partial<ProcessModelInfo> {
  Category: string
  Name: string
  TypeName: string
  Action: string

}

export interface ProcessModelInfo {
  Source: boolean
  Draft: boolean
  Front: boolean
  Back: boolean
  Permission: boolean

}

export interface WebData {
  TypeName: string;
  Category: string;
  LineType: string;
  LineSize: number;
  ShowLines: boolean;
  ShowLineLabels: boolean;
  StageSize?: string;
  Stages: { [key: string]: StageWeb }
}

export interface StageWeb {
  Color?: string;
  Position: StagePosition,
  Lines: { [key: string]: Line }
}

export interface StagePosition {
  x: number;
  y: number
}

export interface Line {
  LineOut: string
  LineIn: string
  LineType?: string
  LineSize?: number
  LinePlug?: string
  PlugSize?: string
  Dash: boolean
}

//
// export interface ProcessAssembly {
//   Saved?: boolean;
//   Edited?: boolean;
//   isDisabled?: boolean;
//   isEnabled?: boolean;
//   Name: string;
//   Description: string;
//   Enable: boolean;
//   Locked: boolean;
//   Version: string;
//   Type: ProcessTypes;
//   ModifyTimeStamp: string;
//   LastModifyTimeStamp: string;
//   ProcessConfig: {
//     StartupStageName: string,
//     Stages: object;
//     WebData: {
//       LineType: string;
//       LineSize: number;
//       ShowLines: boolean;
//       ShowLineLabels: boolean;
//       Arrows?: object;
//       StageSize?: string;
//     }
//   };
// }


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
  Type: string;
  Elapsed: number;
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

export interface StageNode {
  Data: StageData,
  Children: StageNode[]
}

export interface StageData {
  Index: number,
  StageIndex: number;
  ProcessName: string,
  ProcessVersion: string,
  Name: string,
  DisplayName: string,
  Type: string,
  ContextDiff: object,
  SessionDiff: object,
  Elapsed: string,
  ManualControlCause: object
  Children?: StageData[];
}

export interface TransformStage extends StageData {

}

export interface SubStage extends StageData {
  Sub: object;
  Result: object;
  ResultIndex: number;
}

export interface EventStage extends StageData {
  Event: object;
}

export interface FinalStage extends StageData {
  Result: object;
}

export interface CommandStage extends StageData {
  Command: object;
  Result: object;
  ResultIndex: number;

}

export interface ProcessInfo {
  ProcessId: number,
  Name: string,
  Version: string,
  Priority: number,
  Stages: StageNode[],
  HasStages: boolean;
  LastStageIndex: number,
  Status: string,
  StatusTimestamp: string,
  RegisterTimestamp: string,
  EndTimestamp: string,
  ManualControlCause: object,
  WfmElapsed: string,
  Context: object;
  Session: object;
  InitObject: object;
  InitSession: object;
  TimeStamp?: string;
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

export enum ProcessTypes {
  api = 'Api',
  lk = 'Lk',
  admin = 'Admin',
  other = 'Other'
}

@Injectable({
  providedIn: 'root'
})
export class WfmService {
  // region WFM Configurator

  public colors = foregroundColors

  public PROCESSES_DATA: ProcessModel[];
  public Branch: Branch;
  public Process: ProcessModel;
  public ProcessConfigure: Process;
  public ProcessConfigureName: string;
  public Stage: StageModel;
  public StageWeb: StageWeb;
  public StageConfigure: string;
  public Lines = new Array<{ Element: any, Line: LeaderLine }>();
  public StageTypes = ['Transform', 'CRUD', 'Command', 'SubStart', 'Event', 'Final'];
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
  public ProcessChildViews: StageNode[];
  public ProcessViewName: string;
  public ProcessType: string;
  public ProcessFilters = new Array<ProcessFilter>();
  public viewerSelectTab: string;
  public viewerTabIndex: number;
  public PreviewProcess: Process;

  // endregion


  constructor(public ws: WebSocketService, public app: AppService, public dialog: MatDialog) {
  }


  showUsings() {
    const dialog = this.app.dialogue('EditCodeMirror', 'rule_folder',
      'Using', this.ProcessConfigure.Name, null, {
        CodeMirror: this.ProcessConfigure.ProcessConfig.Usings.join('\n'),
        Language: 'csharp',
        width: '70%',
        height: '70%',
        Submit: 'Save Data'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const usings = dialog.componentInstance.additional['CodeMirror'].split(/\r?\n/);
        this.ProcessConfigure.ProcessConfig.Usings = usings
      }
    });
  }

  showOtherModels() {
    const dialogRef = this.dialog.open(EditModelDialogComponent, {
      width: '70%',
      height: '60%',
      panelClass: 'dialog',
      data: {
        Models: this.ProcessConfigure.ProcessConfig.Models
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.ProcessConfigure.ProcessConfig.Models = result;
      }
    });
  }

  tryParseModels() {
    this.tryParseDynamicProcessToModels(this.ProcessConfigure.ProcessConfig).then(code => {
      const dialog = this.app.dialogue('EditCodeMirror', 'rule_folder',
        'Parsed models', this.ProcessConfigure.Name, null, {
          CodeMirror: code,
          Language: 'csharp',
          width: '70%',
          height: '70%',
          Submit: 'Ok'
        });
      dialog.afterClosed().subscribe(() => {
        // if (dialog.componentInstance.Submit) {
        //   const usings = dialog.componentInstance.additional['CodeMirror'].split(/\r?\n/);
        //   this.ProcessConfigure.ProcessConfig.Usings = usings
        // }
      });
    })
  }


  previewProcessAssembly() {
    const dialogRef = this.dialog.open(FullCodeEditDialogComponent, {
      data: {
        Process: this.ProcessConfigure.ProcessConfig
      } as FullCodeEditDialogComponentData
    });
    dialogRef.afterClosed().subscribe(assembly => {
      if (assembly) {
        this.upsertProcessAssembly("PROCESS", assembly.Name, assembly).finally(() => {
          this.app.navigate('/home/wfm/configurator', assembly.Name);
          this.lineCreate();
        });
      }
    });
  }

  showSyntaxErrors() {
    this.getCodeProcessAssembly(this.ProcessConfigure.ProcessConfig).then(code => {
      const dialog = this.app.dialogue('EditCodeMirror', 'rule_folder',
        'InitObject', this.ProcessConfigure.ProcessConfig.TypeName, null, {
          CodeMirror: this.ProcessConfigure.SyntaxErrors,
          Language: 'plaintext',
          width: '70%',
          height: '70%',
          Submit: 'Save Data'
        });
      dialog.afterClosed().subscribe(() => {

      });
    })
  }


  showEditModelDialog(name: string, newProperty: string = null, action = null) {
    const dialogRef = this.dialog.open(EditClassDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {Name: name, NewProperty: newProperty} as EditClassDialogComponentData
    });
    dialogRef.afterClosed().subscribe(result => {
      if (action)
        action(this.ProcessConfigure.ProcessConfig);
    })
  }

  // region WFM Configurator

  getStageInfo(stageIndex: number, processId: number, subject: string): Promise<object> {
    return new Promise<object>((resolve, reject) => {
      this.ws.Command(Command.WFMGetStageContext, {
        ProcessId: processId,
        StageIndex: stageIndex,
        Subject: subject,
        Tab: this.viewerSelectTab
      }).then(result => {
        resolve(result.Data);
      }).catch(error => {
        reject(error);
      });
    });
  }


  // Получить список процессов WFM
  getWfmProcesses(dataFilter?: string): Promise<ProcessModel[]> {
    return new Promise<ProcessModel[]>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGetModels, {
        DataFilter: dataFilter
      }).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить конфигурацию процесса указанной версии
  getProcessConfiguration(Process: Process, Version: string): Promise<Process> {
    return new Promise<Process>((resolve, reject) => {
      // this.ws.Command(Command.WFMGetProcessConfiguration, {Name: Process.Name, Version})
      //   .then(result => {
      //     this.ProcessConfigure = result;
      //     this.ProcessConfigure.Versions = Process.Versions;
      //     this.ProcessConfigure.LastModifyTimeStamp = new Date(this.ProcessConfigure.ModifyTimeStamp).toLocaleString('RU');
      //     const modifyDate = new Date(this.ProcessConfigure.ModifyTimeStamp);
      //     const nowDate = new Date();
      //     const timeDiff = Math.abs(nowDate.getTime() - modifyDate.getTime());
      //     this.ProcessConfigure['DaysAgo'] = Math.ceil(timeDiff / (1000 * 3600 * 24)) - 1;
      //     if (Object.keys(this.ProcessConfigure.ProcessConfig.WebData).length <= 0) {
      //       this.ProcessConfigure.ProcessConfig.WebData = {
      //         LineType: 'fluid',
      //         ShowLines: true,
      //         ShowLineLabels: false,
      //         StageSize: 'middle',
      //         LineSize: 4
      //       };
      //     }
      //     this.getStageReturns();
      //     resolve(result);
      //   })
      //   .catch(error => reject(error));
    });
  }


  applyProcessAssembly(assembly: ProcessAssembly) {
    this.ProcessConfigure = {
      isEnabled: true,
      isDisabled: false,
      Saved: true,
      Name: assembly.Name,
      EnableRelease: true,
      Edited: false,
      Enable: true,
      Locked: false,
      ProcessConfig: assembly
    } as Process;
    this.ProcessConfigure.LastModifyTimeStamp = new Date(this.ProcessConfigure.ModifyTimeStamp).toLocaleString('RU');
    const modifyDate = new Date(this.ProcessConfigure.ModifyTimeStamp);
    const nowDate = new Date();
    const timeDiff = Math.abs(nowDate.getTime() - modifyDate.getTime());
    this.ProcessConfigure['DaysAgo'] = Math.ceil(timeDiff / (1000 * 3600 * 24)) - 1;
    this.getStageReturns();
  }

  getProcessAssembly(Name: string): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGet, {Name: Name})
        .then(result => {
          this.applyProcessAssembly(result.Model);
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  createProcessAssembly(Code: string, WebData: WebData, Name: string): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyCreate, {Code, WebData, Name})
        .then(result => {
          this.applyProcessAssembly(result.Model);
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  createNewProcessAssembly(Category, Name: string): Promise<ProcessAssembly> {
    return this.upsertProcessAssembly(Category, Name, {}, true);
  }

  upsertProcessAssembly(Category: string, Name: string, Model: any, CreateNew: boolean = false): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyUpsert, {Category, Name, Model, CreateNew})
        .then(result => {
          if (result.Errors && result.Errors.length > 0) {
            var error = result.Errors.map(x => x.Message).join("\n");
            this.ProcessConfigure.SyntaxErrors = error;
            reject(error)
          } else {
            if (this.ProcessConfigure) {
              this.ProcessConfigure.SyntaxErrors = null;
            }

            this.app.say('accent', `${Category} Saved Success`);

            resolve(result);
          }
        })
        .catch(error => {
          if (this.ProcessConfigure) {
            this.ProcessConfigure.SyntaxErrors = error;
          }
          reject(error)
        });
    });
  }

  getProcessModels(): Promise<{ Branch: string, Models: ProcessModel[], Catalogs: Catalog[] }> {
    return new Promise<{ Branch: string, Models: ProcessModel[], Catalogs: Catalog[] }>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGetModels, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  getProcessTree(): Promise<{ Branch: string, Catalogs: Catalog[], ProcessModels: ProcessModel[], ActionColors: { key: string } }> {
    return new Promise<{ Branch: string, Catalogs: Catalog[], ProcessModels: ProcessModel[], ActionColors: { key: string } }>((resolve, reject) => {
      this.ws.Command(Command.SystemWFMProcessGetTree, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  getChangedProcessModels(): Promise<{ Branch: string, Models: ProcessModel[] }> {
    return new Promise<{ Branch: string, Models: ProcessModel[] }>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGetChangedModels, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }


  loadProcessAssembly(TypeName: string): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyLoad, {TypeName})
        .then(result => {
          this.applyProcessAssembly(result.Model);
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  tryParseDynamicProcessToModels(Process: ProcessAssembly): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyTryParseDynamicProcessToModels, {Process})
        .then(result => {
          resolve(result.Code);
        })
        .catch(error => reject(error));
    });
  }

  validateProcessAssemblyCode(Code: string): Promise<DiagnosticModel[]> {
    return new Promise<DiagnosticModel[]>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyValidateCode, {Code})
        .then(result => {
          resolve(result.Errors);
        })
        .catch(error => reject(error));
    });
  }

  formatProcessAssemblyCode(Code: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyFormatCode, {Code})
        .then(result => {
          resolve(result.Code);
        })
        .catch(error => reject(error));
    });
  }


  getCodeProcessAssembly(Process: ProcessAssembly): Promise<{ Code: string, Errors: DiagnosticModel[] }> {
    return new Promise<{ Code: string, Errors: DiagnosticModel[] }>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGetCode, {Process})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  commitProcessAssembly(Names: string[], Message: string): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyCommit, {Names, Message})
        .then(result => {
          this.app.say('accent', `Success commit to branch - ${result.Branch} \n ${result.Names.join('\n')}`);
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // Установка признака 'По умолчанию' на версии процесса
  setProcessDefaultVersion(Name: string, Version: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMSetProcessDefaultVersion, {Name, Version})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Включение/отключение версии процесса
  enableProcess(Name: string, Version: string, Enable: boolean): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMEnableProcess, {Name, Version, Enable})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  enableReleaseProcess(Name: string, Enable: boolean): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMEnableReleaseProcess, {Name, Enable})
        .then((result) => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // Блокировка версии процесса
  lockProcess(Name: string, Version: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMLockProcessVersion, {Name, Version})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Разблокировка версии процесса для радактирования
  unlockProcess(Name: string, Version: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMUnLockProcessVersion, {Name, Version})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Установка/изменение описания для процесса
  setProcessDescription(Name: string, Description: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMSetProcessDescription, {Name, Description})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Установка/изменение типа для процесса
  setProcessType(Name: string, Type: ProcessTypes): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMSetProcessType, {Name, Type})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Сохранить конфигурацию указанной версии процесса в файле экспорта данных (Base64 string)
  saveFileProcessVersion(Process) {
    this.ws.Command(Command.WFMSaveProcessVersion, {
      Process: Process.ProcessConfig,
    })
      .then(result => {
        const Mime = 'application/octet-stream';
        const a = document.createElement('a');
        a.href = 'data:' + Mime + ';base64,' + result['Base64ProcessData'];
        a.download = Process.Name + ' (' + Process.Version + ').wpd';
        a.click();
      })
      .catch();
  }

  // Загрузить версию процесса, из dump данных формируем конфигурацию
  loadProcessVersionFile(event) {
    this.app.onFileHandler('browse', event).then(fileList => {
        this.loadProcessVersion(fileList[0]['Body']).then(process => {
          this.lineRemove();
          const {
            Name,
            TypeName,
            InitObject: {Name: InitObjectName},
            Context: {Name: ContextName},
            ProcessResult: {Name: ProcessResultName}
          } = this.ProcessConfigure.ProcessConfig as any;
          process.Name = Name;
          process.TypeName = TypeName;
          process.InitObject.Name = InitObjectName;
          process.Context.Name = ContextName;
          process.ProcessResult.Name = ProcessResultName;

          this.ProcessConfigure.ProcessConfig = process;

          this.ProcessConfigure['Saved'] = false;

          this.getStageReturns();
          setTimeout(() => {
            this.lineCreate();
          }, 100);
        });
      }
    );
  }

  loadProcessVersion(B64Data): Promise<ProcessAssembly> {
    return new Promise<ProcessAssembly>((resolve, reject) => {
      this.ws.Command(Command.WFMLoadProcessVersion, {Base64ProcessData: B64Data})
        .then(result => {
          resolve(result.Process);
        })
        .catch(error => reject(error));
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
  storeProcessVersion(Process: Process, noLoader?: boolean): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessVersionStore, {
        Name: Process.Name,
        Version: Process.Version,
        MaxPriority: Process.MaxPriority,
        Enable: Process.Enable,
        ProcessConfig: Process.ProcessConfig,
        LastModifyTimeStamp: Process.ModifyTimeStamp
      }, noLoader).then(Result => {
        this.PROCESSES_DATA.forEach(item => {
          // item.Versions.forEach(version => {
          //   if (version.Version === Process.Version) {
          //     version.MaxPriority = Process.MaxPriority;
          //   }
          // });
        });
        if (this.ProcessConfigure) {
          this.ProcessConfigure.ModifyTimeStamp = Result.ModifyTimestamp;
          this.ProcessConfigure.LastModifyTimeStamp = new Date(this.ProcessConfigure.ModifyTimeStamp).toLocaleString('RU');
          const modifyDate = new Date(this.ProcessConfigure.ModifyTimeStamp);
          const nowDate = new Date();
          const timeDiff = Math.abs(nowDate.getTime() - modifyDate.getTime());
          this.ProcessConfigure['DaysAgo'] = Math.ceil(timeDiff / (1000 * 3600 * 24)) - 1;
        }
        if (!noLoader) {
          this.app.say('accent', 'Saved Success');
        }
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать процесс в БД
  createProcess(Name: string, Description: string, Type?: ProcessTypes): Promise<Process> {
    return new Promise<Process>((resolve, reject) => {
      this.ws.Command('WFM.Process.Add', {
        Name, Description, Type
      }).then(result => {
        this.app.say('accent', 'Process Created');
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать версию процесса в БД
  createProcessVersion(Name: string, Version: string): Promise<ProcessVersion> {
    return new Promise<ProcessVersion>((resolve, reject) => {
      this.ws.Command(Command.WFMCreateProcessVersion, {Name, Version})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // Экспортировать процессы
  // ExportProcesses(OnlyDefault?: boolean, LastModifyTimeStamp?: string, Names?: string[]) {
  //   this.ws.Command(Command.WFMExportProcesses, {
  //     Names: Names ? Names : null,
  //     LastModifyTimeStamp: LastModifyTimeStamp ? LastModifyTimeStamp : null,
  //     OnlyDefault: OnlyDefault ? OnlyDefault : null,
  //   })
  //     .then(result => {
  //       const Mime = 'application/octet-stream';
  //       const a = document.createElement('a');
  //       a.href = 'data:' + Mime + ';base64,' + result['B64Data'];
  //       a.download = 'Export Processes from ' + new Date(result.TimeStamp).toLocaleString('RU') + '.wpf';
  //       a.click();
  //     })
  //     .catch();
  // }

  // Получить список всех релизов
  GetReleases(): Promise<ReleaseInfo[]> {
    return new Promise<ReleaseInfo[]>((resolve, reject) => {
      this.ws.Command(Command.WFMGetReleases, {})
        .then(result => {
          resolve(result.Releases);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Создать новый релиз
  CreateRelease(ReleaseVersion: number, IsPath: boolean, ProcessNames: string[]) {
    this.ws.Command(Command.WFMCreateRelease, {
      ReleaseVersion, IsPath, ProcessNames
    })
      .then(result => {
        const Mime = 'application/octet-stream';
        const a = document.createElement('a');
        a.href = 'data:' + Mime + ';base64,' + result['B64Data'];
        a.download = result['FileName'];
        a.click();
      })
      .catch();
  }

  // Получить файл существующего релиза
  GetReleaseFile(ReleaseName: string) {
    this.ws.Command(Command.WFMGetReleaseFile, {
      ReleaseName
    })
      .then(result => {
        const Mime = 'application/octet-stream';
        const a = document.createElement('a');
        a.href = 'data:' + Mime + ';base64,' + result['B64Data'];
        a.download = result['FileName'];
        a.click();
      })
      .catch();
  }

  // Удалить существующий релиз
  // DeleteRelease(ReleaseName: string) {
  //   this.ws.Command('WFM.DeleteRelease', {
  //     ReleaseName
  //   }).then(() => {
  //
  //   });
  // }

  // Удалить конфигурацию всех версий процесса из БД
  removeProcess(Name: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMRemoveProcess, {Name})
        .then(() => {
          resolve('Success');
        }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить конфигурацию указанной версии процесса из БД
  removeProcessVersion(Name: string, Version: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMRemoveProcessVersion, {Name, Version})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }


  hasProcessChanges(process: Process): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
      if (process) {
        if (!process.Versions) {
          resolve(true);
          return;
        }
        let defaultVersion = process.Versions.find(x => x.IsDefault).Version;
        const Payload = {
          ProcessName: process.Name,
          Version: process.Version == defaultVersion ? null : process.Version,
          Data: process.ProcessConfig
        };

        this.ws.Command('WFM.HasProcessChanges', Payload)
          .then(result => {
            resolve(result.HasChanges);
          })
          .catch(error => reject(error));
      } else {
        resolve(false);
      }
    });
  }

  validateScript(ScriptType: string, Text: string, Process: Process) {
    this.ws.Command('WFM.ValidateScript', {
      Name: Process.Name,
      Version: Process.Version,
      ScriptType,
      Text
    }).then(() => {
      this.app.say('accent', ScriptType + ' Success');
    });
  }

  // Проверка процесса
  validateProcess(process: Process) {
    const defaultVersion = process.Versions.find(x => x.IsDefault).Version;
    this.ws.Command('WFM.ValidateProcess2', {
      ProcessName: process.Name,
      Version: process.Version == defaultVersion ? null : process.Version,
    }).then((result) => {
      if (result.Errors.length > 0) {
        this.app.say('warn', result.Errors.join('\r\n'), 100, null, null, 'OK');
      }
    });
  }

  addStageInternal(type: string, name: string) {
    let canAdd = true;
    Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(stageName => {
      if (stageName === name) {
        canAdd = false;
      }
    });

    let position = this.StageWeb ? {x: this.StageWeb.Position.x + 150, y: this.StageWeb.Position.y + 50} : {
      x: 1000,
      y: -1000
    }

    if (canAdd) {
      let newStage: Partial<StageModel>;
      let newStageWeb: StageWeb
      switch (type) {
        case 'Transform' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetNextStage: '',
          };
          break;
        }
        case 'CRUD' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetData: '',
            GetNextStage: '',
            Properties: {
              Model: '',
              Action: '',
            }
          };
          break;
        }
        case 'Command' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetData: '',
            GetNextStage: '',
            Properties: {
              CommandName: '',
            }
          };
          break;
        }
        case 'Event' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetData: '',
            GetNextStage: '',
            Properties: {
              EventName: '',
            }
          };
          break;
        }
        case 'SubStart' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetData: '',
            GetNextStage: '',
            Properties: {
              ProcessName: '',
              ProcessTypeName: ''
            }
          };
          break;
        }
        case 'Final' : {
          newStageWeb = {
            Lines: {},
            Position: position
          }
          newStage = {
            Type: type,
            Name: name,
            DisplayName: name,
            GetData: '',
          };
          break;
        }
      }
      const stages = {};
      stages[name] = newStage;
      this.ProcessConfigure.ProcessConfig.Stages[name] = newStage;
      this.ProcessConfigure.ProcessConfig.WebData.Stages[name] = newStageWeb;
      this.ProcessConfigure['Saved'] = false;
      this.getStageReturns();
      setTimeout(() => {
        this.lineCreate();
      }, 100);
    }
  }


  // Добавить шаг процесса
  addStage(type: string) {
    const dialog = this.app.dialogue('InputRequest', 'add_circle', 'Add New Stage ' + type, 'Stage name');
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const name = dialog.componentInstance.InputRequest;
        this.addStageInternal(type, name);
      } else {
        this.addStage(type);
        this.app.say('warn', 'Stage named "' + name + '" already exists', 100, undefined, undefined, 'OK');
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
          // this.ProcessConfigure.ProcessConfig.Stages[name] = newStage;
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
  displayNameStage(newName: string, stageName: string) {
    this.ProcessConfigure.ProcessConfig.Stages[stageName].DisplayName = newName;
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
      Object.defineProperty(this.ProcessConfigure.ProcessConfig.Stages, newName, Object.getOwnPropertyDescriptor(this.ProcessConfigure.ProcessConfig.Stages, oldName));
      delete this.ProcessConfigure.ProcessConfig.Stages[oldName];

      this.ProcessConfigure.ProcessConfig.Stages[newName].Name = newName;

      Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(item => {
        const regexp = RegExp('return\\s*(?<returnStage>[^;]+);', 'g') as any;
        const script = this.ProcessConfigure.ProcessConfig.Stages[item].GetNextStage;
        // if (this.ProcessConfigure.ProcessConfig.Stages[item].Type === 'Event' && this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName === oldName) {
        //   this.ProcessConfigure.ProcessConfig.Stages[item].NextStageName = newName;
        //   this.changeArrows(item, oldName, newName);
        // }
        if (script !== undefined) {
          [...script.matchAll(regexp)].forEach(returns => {
            if (returns[1] === oldName) {
              this.ProcessConfigure.ProcessConfig.Stages[item].GetNextStage = script.replaceAll(returns[0], `return ${newName};`);
              this.changeArrows(item, oldName, newName);
            }
          });
        }
      });
      if (this.ProcessConfigure.ProcessConfig.Startup === oldName) {
        this.ProcessConfigure.ProcessConfig.Startup = newName;
      }
      this.StageConfigure = newName;
      this.ProcessConfigure['Saved'] = false;
    } else if (newName.length <= 0) {
      this.app.say('warn', 'Error: Name cannot be null');
    }
  }

  changeArrows(item, oldName, newName) {
    if (this.ProcessConfigure.ProcessConfig.WebData.Stages[item].Lines[oldName]) {
      Object.defineProperty(this.ProcessConfigure.ProcessConfig.WebData.Stages, newName, Object.getOwnPropertyDescriptor(this.ProcessConfigure.ProcessConfig.WebData.Stages, oldName));
      delete this.ProcessConfigure.ProcessConfig.WebData.Stages[oldName];

      Object.defineProperty(this.ProcessConfigure.ProcessConfig.WebData.Stages[item].Lines, newName, Object.getOwnPropertyDescriptor(this.ProcessConfigure.ProcessConfig.WebData.Stages[item].Lines, oldName));
      delete this.ProcessConfigure.ProcessConfig.WebData.Stages[item].Lines[oldName];
    }
  }

  // Редактировать шаг проесса
  editStage(stage: string) {
    this.StageConfigure = stage;
    this.Stage = this.ProcessConfigure.ProcessConfig.Stages[stage];
    this.StageWeb = this.ProcessConfigure.ProcessConfig.WebData.Stages[stage];
    this.getStageReturns();
    this.app.navigate('/home/wfm/configurator/' + this.ProcessConfigureName.replace(/\s/g, '') + '/stage', stage);
    this.update.next('update');
  }

  // Установить старотовый шаг
  setStartupStage(stage: string) {
    this.ProcessConfigure.ProcessConfig.Startup = stage;
    this.getStageReturns();
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }

  // Удалить шаг
  deleteStage(stage: string) {
    delete this.ProcessConfigure.ProcessConfig.Stages[stage];
    delete this.ProcessConfigure.ProcessConfig.WebData.Stages[stage];
    this.getStageReturns();
    if (this.ProcessList) {
      this.editStage(this.ProcessConfigure.ProcessConfig.Startup);
    }
    setTimeout(() => {
      this.lineCreate();
    }, 100);
  }


  stageColors(type: string) {
    switch (type) {
      case 'Final' :
        return '#F6511D';
      case 'SubStart' :
        return '#0089ED';
      case 'Event' :
        return '#FCA6ED';
      case 'CRUD' :
        return 'seagreen';
      case 'Command' :
        return '#0FD334';
      case 'Transform' :
        return '#0F8B8D';
      default :
        return '#50514F';
    }
  }

  // Получить все ретурны шага
  getStageReturns() {

    const stageNames = Object.keys(this.ProcessConfigure.ProcessConfig.Stages);

    let webData: WebData = {
      TypeName: this.ProcessConfigure.ProcessConfig.WebData.TypeName,
      Category: this.ProcessConfigure.ProcessConfig.WebData.Category,
      LineType: this.ProcessConfigure.ProcessConfig.WebData.LineType,
      LineSize: this.ProcessConfigure.ProcessConfig.WebData.LineSize,
      ShowLines: this.ProcessConfigure.ProcessConfig.WebData.ShowLines,
      ShowLineLabels: this.ProcessConfigure.ProcessConfig.WebData.ShowLineLabels,
      StageSize: this.ProcessConfigure.ProcessConfig.WebData.StageSize,
      Stages: this.ProcessConfigure.ProcessConfig.WebData.Stages ?? {} as any
    }

    Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(item => {

        let stage: StageModel = this.ProcessConfigure.ProcessConfig.Stages[item];
        let webStage: StageWeb = this.ProcessConfigure.ProcessConfig.WebData.Stages[item] ?? {
          Position: {x: 0, y: 0},
          Color: '#50514F',
          Lines: {}
        };

        webStage.Color = this.stageColors(stage.Type);

        if (this.ProcessConfigure.ProcessConfig.Startup === stage.Name) {
          webStage.Color = '#5CADD5';
        }

        const regexp = RegExp('return\\s*(?<returnStage>[^;]+);', 'gm') as any;

        let returnStages = new Array<ReturnStage>();
        stage.ReturnStages = new Array<string>();
        if (!!stage.GetNextStage) {
          [...stage.GetNextStage['matchAll'](regexp)]
            .map(({groups: {returnStage}}) => {
              return returnStage
            })
            .filter(x => {
              return stageNames.includes(x)
            })
            .forEach(returnStage => returnStages.push({Name: returnStage, State: 'SUCCESS'}));
        }

        if (!!stage.GetErrorNextStage) {
          [...stage.GetErrorNextStage['matchAll'](regexp)]
            .map(({groups: {returnStage}}) => {
              return returnStage
            })
            .filter(x => {
              return stageNames.includes(x)
            })
            .forEach(returnStage => returnStages.push({Name: returnStage, State: "FAILED"}));
        }

        if (returnStages) {
          if (!webStage.Lines) {
            webStage.Lines = {}
          }

          returnStages.forEach(returnStage => {
            if (!webStage.Lines[returnStage.Name]) {
              webStage.Lines[returnStage.Name] = {
                LineIn: 'top',
                LineOut: 'auto',
                Dash: false
              };
            }
            webStage.Lines[returnStage.Name].Dash = returnStage.State == 'FAILED';
          });


          Object.keys(webStage.Lines).forEach(key => {
            if (!returnStages.some(x => x.Name == key)) {
              delete webStage.Lines[key]
            }
          })

          stage.ReturnStages = returnStages.map(x => x.Name);
        }

        webData.Stages[stage.Name] = webStage;
      }
    )

    this.ProcessConfigure.ProcessConfig.WebData = webData;
  }

  // Создать линию
  lineCreate() {
    this.lineRemove();
    if (this.ProcessConfigure) {
      LeaderLine.positionByWindowResize = true;
      Object.keys(this.ProcessConfigure.ProcessConfig.Stages).forEach(key => {
        if (this.ProcessConfigure.ProcessConfig.Stages[key].ReturnStages) {
          this.ProcessConfigure.ProcessConfig.Stages[key].ReturnStages.forEach(end => {
            if (this.ProcessConfigure.ProcessConfig.Stages[end]) {
              const showLabels = this.ProcessConfigure.ProcessConfig.WebData.ShowLineLabels;
              const startColor = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Color;
              const endColor = this.ProcessConfigure.ProcessConfig.WebData.Stages[end].Color;
              const lineOut = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].LineOut;
              const lineIn = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].LineIn;
              const lineType = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].LineType;
              const lineSize = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].LineSize;
              const plugSize = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].PlugSize;
              const dash = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].Dash;
              const linePlug = this.ProcessConfigure.ProcessConfig.WebData.Stages[key].Lines[end].LinePlug;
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
                if (startObj !== endObj) {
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
                } else {
                  const dialog = this.app.dialogue('SubmitWarn', 'error',
                    `Stage "${key}" returned to itself, this is not allowed!`, null, null, {Submit: 'Edit Stage'});
                  dialog.afterClosed().subscribe(() => {
                    if (dialog.componentInstance.Submit) {
                      this.editStage(key);
                    }
                  });
                }
              }
            }
          });
        }
      });
    }
    const elmWrapper = document.getElementById('line-wrapper');
    const rectWrapper = elmWrapper?.getBoundingClientRect();
    this.Lines.forEach(item => {
      item.Element.style.transform = 'translate(-' +
        (rectWrapper.left + pageXOffset) + 'px, -' +
        (rectWrapper.top + pageYOffset) + 'px)';
      elmWrapper.appendChild(item.Element);
    });
    const updateInterval = setInterval(() => {
      this.linesPositionUpdate();
    });
    setTimeout(() => {
      clearInterval(updateInterval);
    }, 500);
  }

  // Обновить позиции всех линий
  linesPositionUpdate() {
    const elmWrapper = document.getElementById('line-wrapper');
    const rectWrapper = elmWrapper?.getBoundingClientRect();
    this.Lines.forEach(item => {
      if (rectWrapper) {
        item.Element.style.transform = 'translate(-' +
          (rectWrapper.left + pageXOffset) + 'px, -' +
          (rectWrapper.top + pageYOffset) + 'px)';
      }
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
    const elmWrapper = document.getElementById('body');
    const rectWrapper = elmWrapper?.getBoundingClientRect();
    this.Lines.forEach(item => {
      if (rectWrapper) {
        item.Element.style.transform = 'translate(-' +
          (rectWrapper.left + pageXOffset) + 'px, -' +
          (rectWrapper.top + pageYOffset) + 'px)';
        elmWrapper.appendChild(item.Element);
      }
      item.Line.remove();
    });
    this.Lines = new Array<any>();
  }

  // Обновить позицию шага
  setStagePosition(key, config, multiple ?) {
    // const offsetX = document.getElementById('boundary').offsetWidth - 220;
    const element = document.getElementById(key);
    const values = element.style.transform.split(/\w+\(|\);?/);
    if (!values[1] || !values[1].length) {
      return [];
    }
    const transform = values[1].split(/,\s?/g);
    // if (config.ProcessConfig.Stages[key].WebData.Position.x > offsetX) {
    //   config.ProcessConfig.Stages[key].WebData.Position.x = offsetX;
    // } else
    if (multiple) {
      config.ProcessConfig.WebData.Stages[key].Position = {
        x: config.ProcessConfig.WebData.Stages[key].Position.x + multiple.x,
        y: config.ProcessConfig.WebData.Stages[key].Position.y + multiple.y
      };
    } else {
      config.ProcessConfig.WebData.Stages[key].Position = {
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
        this.editStage(this.ProcessConfigure.ProcessConfig.Startup);
      }
    });
  }

  resetWfmCommandCache()
    :
    void {
    this.ws.Command('WFM.ResetCommandCache', {}).then(() => {
      this.app.say('accent', 'WFM Command Cache Cleared');
    }).catch();
  }

  resetWfmCache()
    :
    void {
    this.ws.Command('WFM.ResetCache', {}).then(() => {
      this.app.say('accent', 'WFM Cache Cleared');
    }).catch();
  }

  // endregion

  // region WFM Viewer

  GetChildsProcessDetail(Type: string, parentProcessId: number): Promise<ProcessInfo[]> {
    return new Promise<ProcessInfo[]>((resolve, reject) => {
      const Payload = {
        ParentProcessId: parentProcessId
      };
      switch (Type) {
        case 'Manual': {
          Type = 'WFM.GetManualChildsProcessDetail';
          break;
        }
        case 'Idle': {
          Type = 'WFM.GetIdleChildsProcessDetail2';
          break;
        }
        case 'Completed': {
          Type = 'WFM.GetCompletedChildsProcessDetail';
          break;
        }
      }
      this.ws.Command(Type, Payload)
        .then(result => {
          result.ProcessInfo.RegisterTimestamp = new Date(result.ProcessInfo.RegisterTimestamp).toLocaleString('RU');
          resolve(result.ProcessInfo);
        })
        .catch(error => reject(error));
    });

  }


  GetViewProcesses(Type: string, StartProcessId ?: any, Count ?: number, Filtered ?: boolean): Promise<{ Processes: ViewProcess[], TotalCount: number }> {
    return new Promise<{ Processes: ViewProcess[], TotalCount: number }>((resolve, reject) => {
      const Payload = {
        Count: Count,
        Filters: Filtered ? this.ProcessFilters : null
      };
      Type === 'Corrupted' ? Payload['TimeStamp'] = StartProcessId : Payload['StartProcessId'] = StartProcessId;
      switch (Type) {
        case 'Manual': {
          Type = 'WFM.GetManualProcesses2';
          break;
        }
        case 'Idle': {
          Type = 'WFM.GetIdleProcesses2';
          break;
        }
        case 'Completed': {
          Type = 'WFM.GetCompletedProcesses2';
          break;
        }
      }
      this.ws.Command(Type, Payload)
        .then(result => {
          if (!Filtered) {
            switch (Type) {
              case 'WFM.GetManualProcesses2': {
                this.ManualCount = result.TotalCount;
                break;
              }
              case 'WFM.GetIdleProcesses2': {
                this.IdleCount = result.TotalCount;
                break;
              }
              case 'WFM.GetCompletedProcesses2': {
                this.CompletedCount = result.TotalCount;
                break;
              }
            }
          }
          result.Processes.forEach((item: ViewProcess) => {
            if (item.StatusTimeStamp) {
              item.StatusTimeStamp = new Date(item.StatusTimeStamp).toLocaleString('RU');
            }
            if (item.RegisterTimestamp && item.EndTimestamp) {
              let elapsed = new Date(item.EndTimestamp).getTime() - new Date(item.RegisterTimestamp).getTime();
              item.Elapsed = (elapsed / 1000);
            }
            if (item.RegisterTimestamp) {
              item.RegisterTimestamp = new Date(item.RegisterTimestamp).toLocaleString('RU');
            }
            if (item.EndTimestamp) {
              item.EndTimestamp = new Date(item.EndTimestamp).toLocaleString('RU');
            }
            if (item.TimeStamp) {
              item['LocalTimeStamp'] = new Date(item.TimeStamp).toLocaleString('RU');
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
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  GetCompletedProcessFilters()
    :
    Promise<FilterInfo[]> {
    return new Promise<FilterInfo[]>((resolve, reject) => {
      this.ws.Command('WFM.GetCompletedProcessFilters', {}).then(result => {
        resolve(result.FilterInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

// Получить детальную информаию по мануальному процессу
  GetProcessDetail(Type: string, ProcessId: number, TimeStamp ?: string, StageIndex ?: number): Promise<ProcessInfo> {
    return new Promise<ProcessInfo>((resolve, reject) => {
      const Payload = {
        ProcessId,
        StartIndex: StageIndex
      };
      Type === 'Corrupted' ? Payload[TimeStamp] = TimeStamp : null;
      switch (Type) {
        case 'Manual': {
          Type = 'WFM.GetManualProcessDetail2';
          break;
        }
        case 'Idle': {
          Type = 'WFM.GetIdleProcessDetail2';
          break;
        }
        case 'Completed': {
          Type = 'WFM.GetCompletedProcessDetail2';
          break;
        }
      }
      this.ws.Command(Type, Payload, null, "00:02:00")
        .then(result => {
          result.ProcessInfo.RegisterTimestamp = new Date(result.ProcessInfo.RegisterTimestamp).toLocaleString('RU');
          resolve(result.ProcessInfo);
        })
        .catch(error => reject(error));
    });
  }

  RestartProcess(ProcessId: number, StageIndex: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMRestartProcess2, {ProcessId, StageIndex}).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  RestartProcessWithNewData(ProcessId: number, StageIndex: number, Data: object): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.WFMRestartProcessWithNewData, {ProcessId, StageIndex, Data}).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  elapse(elapsed)
    :
    string {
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

  // Отправить на ручное управление - только для IDLE
  ChangeProcessesStatus(Processes: { NewStatus: string; ProcessId: number; CurrentStatus: string; }  []): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMChangeProcessesStatus, {Processes}
      ).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Вернуть в последнее рабочее состояние
  ProcessesMoveFromCompleted(ProcessIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessesMoveFromCompleted, {ProcessIds}
      ).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отправить в завершенные
  ProcessesMoveToCompleted(ProcessIds: number[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessesMoveToCompleted + '2', {ProcessIds}
      ).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion
  getGlobalModels() {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyGetGlobalModels, {}
      ).then((result) => {
        resolve(result.GlobalModels);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addGlobalModel(Category: string, Name: string, Model: GlobalModel, CreateNew: boolean = false) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyUpsert, {Category, Name, Model, CreateNew})
        .then(result => {
          if (result.Errors) {
            reject(result.Errors)
          } else {
            this.app.say('accent', 'Saved Success');
            resolve(result);
          }
        })
        .catch(error => {
          reject(error)
        });
    });
  }

  openGlobalDialog() {
    const dialogRef = this.dialog.open(EditGlobalModelsDialogComponent, {
      data: {} as EditGlobalModelsDialogComponentData
    });
    dialogRef.afterClosed().subscribe(assembly => {
      // if (assembly) {
      //   this.upsertProcessAssembly(assembly.Name, assembly).finally(() => {
      //     this.app.navigate('/home/wfm/configurator', assembly.Name);
      //     this.lineCreate();
      //   });
      // }
    });
  }

  validateProcessAssemblyGlobalModel(Model: GlobalModel): Promise<DiagnosticModel[]> {
    return new Promise<DiagnosticModel[]>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyValidateGlobalModel, {Model})
        .then(result => {
          resolve(result.Errors);
        })
        .catch(error => reject(error));
    });
  }

  getApiRelatedData(MethodName: string) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.SystemWFMGetApiRelatedData, {MethodName})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  upsertApi(payload: { MethodName: string, Description: string, HandlerType: string, CommandDTO: object, ResultDTO: object, SaveCompleted: boolean, SaveManual: boolean, Roles: string[] }) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.SystemWFMApiUpsert, payload)
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  removeProcessAssemblyDraft(TypeName: string) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.WFMProcessAssemblyRemoveDraft, {TypeName})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  developerExecute(processName: string, payload: object) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command("Developer.Execute", {
        SaveManual: true,
        InitialData: payload,
        ProcessName: processName,
        SaveCompleted: true
      })
        .then(result => resolve(result))
        .catch(error => reject(error))
    });
  }
}
