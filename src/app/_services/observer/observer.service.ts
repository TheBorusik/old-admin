import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

export interface AdapterHealth {
  Name: string;
  Type: string;
  AdapterVersion: string;
  SalVersion: number;
  State: string;
  Contour: string;
  StartTime?: string;
  LastStateUpdateTime: string;
  DownTime?: string
}

export interface ErrorOperation {
  CorrelationId: string;
  Contour: string;
  AdapterType: string;
  AdapterName: string;
  TimeStamp: string;

  RoutingKey: string;
  ExchangeType: string;

  Exception: string;
  Payload: string;
  Headers: string;

  ErrorType: string;
  WfmProcessId?: number;
  OrderId?: number;
}

export interface AdapterConfiguration {
  AdapterType: string;
  ConfigurationId: string;
  Condition: {
    IsContainerised: boolean;
    Host: string;
  };
  Name: string;
  Description: string;
  Enabled: boolean;
  ConfigSections?: Section[];
  SelectedSection?: Section;
  CompleteData?: any;
}

export interface AdapterType {
  AdapterType: string;
  MaxInstances: number;
  Configurations?: AdapterConfiguration[];
}

export interface Section {
  SectionId: string;
  ConfigurationId?: string;
  Name: string;
  Inherited: string;
  BuildTable: string;
  BuildRules: string;
  JsonData: string;
  Locked?: boolean;
  CompleteJsonData?: string;
  ModifyTimeStamp?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ObserverService {
  public SYSTEM_SERVICES_DATA: AdapterHealth[] = [];
  public SYSTEM_TYPES_DATA: AdapterType[] = [];

  public SYSTEM_ERRORS_COMMAND_DATA: ErrorOperation[] = [];
  public SYSTEM_ERRORS_EVENT_DATA: ErrorOperation[] = [];
  public SYSTEM_ERRORS_RESULT_DATA: ErrorOperation[] = [];
  public SYSTEM_ERRORS_WFM_DATA: ErrorOperation[] = [];
  public SYSTEM_ERRORS_OTHER_DATA: ErrorOperation[] = [];

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // region System
  // region Adapter States
  // Получить список адаптеров
  getSystemServices(): Promise<AdapterHealth[]> {
    return new Promise<AdapterHealth[]>((resolve, reject) => {
      this.ws.Command('GetAdaptersHealth', 'Observer.GetAdaptersHealth', {}).then(result => {
        result.AdaptersHealth.sort((a, b) => {
          if (a.LastStateUpdateTime > b.LastStateUpdateTime) {
            return -1;
          }
          if (a.LastStateUpdateTime < b.LastStateUpdateTime) {
            return 1;
          }
        });
        result.AdaptersHealth.forEach((item: AdapterHealth) => {
          if (item.StartTime) {
            item.StartTime = new Date(item.StartTime).toLocaleString();
          }
          if (item.DownTime) {
            item.DownTime = new Date(item.DownTime).toLocaleString();
          }
          if (item.LastStateUpdateTime) {
            item.LastStateUpdateTime = new Date(item.LastStateUpdateTime).toLocaleString();
          }
        });
        resolve(result.AdaptersHealth);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить запись о статусе адаптера
  deleteAdapterHealth(service: AdapterHealth): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('DeleteAdapterHealth', 'Observer.DeleteAdapterHealth', {
        Type: service.Type,
        Name: service.Name,
        Contour: service.Contour
      }).then(() => {
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Adapter Configurations
  // Получить список всех типов адаптеров
  getAdapterTypes(): Promise<AdapterType[]> {
    return new Promise<AdapterType[]>((resolve, reject) => {
      this.ws.Command('GetAdapterTypes', 'Config.AdapterTypes.Get', {}).then(result => {
        resolve(result.AdapterTypes);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать/Изменить тип адаптера
  upsertAdapterType(AdapterType: AdapterType): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('UpsertAdapterType', 'Config.AdapterType.Upsert', AdapterType).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить тип адаптера
  deleteAdapterType(AdapterType: AdapterType): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('DeleteAdapterType', 'Config.AdapterType.Delete', {AdapterType: AdapterType.AdapterType}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список конфигураций типа адаптера
  getAdapterConfiguration(AdapterType: string): Promise<AdapterConfiguration[]> {
    return new Promise<AdapterConfiguration[]>((resolve, reject) => {
      this.ws.Command('GetAdapterConfiguration', 'Config.AdapterConfiguration.Get', {AdapterType}).then(result => {
        resolve(result.Configurations);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать конфигурацию адаптера
  createAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<AdapterConfiguration>((resolve, reject) => {
      this.ws.Command('CreateAdapterConfiguration', 'Config.AdapterConfiguration.Create', AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать базовую Back конфигурацию адаптера
  createBaseBackAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('CreateBaseBackAdapterConfiguration', 'Config.AdapterConfiguration.CreateBaseBack', AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать базовую Front конфигурацию адаптера
  createBaseFrontAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('CreateBaseFrontAdapterConfiguration', 'Config.AdapterConfiguration.CreateBaseFront', AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Клонировать конфигурацию
  cloneAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('CloneAdapterConfiguration', 'Config.AdapterConfiguration.Clone', AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Клонировать наследие конфигурации
  cloneInheritedAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('CloneInheritedAdapterConfiguration', 'Config.AdapterConfiguration.CloneInherited', AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить конфигурацию адаптера
  updateAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('UpdateAdapterConfiguration', 'Config.AdapterConfiguration.Update', AdapterConfigurations).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить конфигурацию адаптера
  deleteAdapterConfiguration(ConfigurationId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('DeleteAdapterConfiguration', 'Config.AdapterConfiguration.Delete', {ConfigurationId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить секции конфигурации
  getConfigurationSection(ConfigurationId: string): Promise<Section[]> {
    return new Promise<Section[]>((resolve, reject) => {
      this.ws.Command('GetConfigurationSection', 'Config.Section.Get', {ConfigurationId}).then(result => {
        resolve(result.ConfigurationSections);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать секцию конфигурации
  createSection(Section: Section): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('CreateSection', 'Config.Section.Create', Section).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить секцию конфигурации
  updateSection(Section): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('UpdateSection', 'Config.Section.Update', Section).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить секцию конфигурации
  deleteSection(SectionId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('DeleteSection', 'Config.Section.Delete', {SectionId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить скомпелированную секцию
  getLastModifySection(SectionId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('GetAdapterConfiguration', 'Config.GetCompletedSectionData', {SectionId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить скомпелированную конфигурацию
  getCompleteConfiguration(ConfigurationId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('GetAdapterConfiguration', 'Config.GetConfiguration', {ConfigurationId}).then(result => {
        resolve(result.JsonConfiguration);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Config.Section.GetBase
  getBaseSection(): Promise<Section[]> {
    return new Promise<Section[]>((resolve, reject) => {
      this.ws.Command('GetBaseSection', 'Config.Section.GetBase', {}).then(result => {
        resolve(result.ConfigurationSections);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Экспортировать конфигурации
  ExportConfiguration(LastModifyTimeStamp?: string) {
    const ExportConfiguration = new Request();
    ExportConfiguration.CorrelationId = 'ExportConfiguration_' + ((Math.random() * (999)).toString());
    ExportConfiguration.Payload.Type = 'Config.Export';
    ExportConfiguration.Payload.Payload = {
      LastModifyTimeStamp: LastModifyTimeStamp ? LastModifyTimeStamp : null
    };
    this.ws.sendMessage(ExportConfiguration, true);
    const sub = this.ws.messages.subscribe(result => {
      if (result.CorrelationId === ExportConfiguration.CorrelationId) {
        if (result.Type === 'Response') {
          const {Payload: {Result, ResultCode}} = result;
          if (ResultCode === 'Success') {
            const Mime = 'application/octet-stream';
            const a = document.createElement('a');
            a.href = 'data:' + Mime + ';base64,' + Result['B64Data'];
            a.download = 'Export Adapter Config from ' + new Date(result.TimeStamp).toLocaleString() + '.cpf';
            a.click();
          }
        }
        sub.unsubscribe();
      }
    });
  }

  // Импортировать процессы
  ImportConfiguration(event, IgnoreTimeStamp?: boolean): Promise<string> {
    return new Promise<string>((resolve) => {
      this.app.onFileHandler('browse', event).then(fileList => {
        const ImportConfiguration = new Request();
        ImportConfiguration.CorrelationId = 'ImportConfiguration_' + ((Math.random() * (999)).toString());
        ImportConfiguration.Payload.Type = 'Config.Import';
        ImportConfiguration.Payload.Payload = {
          B64Data: fileList[0]['Body'],
          IgnoreTimeStamp
        };
        this.ws.sendMessage(ImportConfiguration, true);
        const sub = this.ws.messages.subscribe(result => {
          if (result.CorrelationId === ImportConfiguration.CorrelationId) {
            if (result.Type === 'Response') {
              const {Payload: {ResultCode}} = result;
              if (ResultCode === 'Success') {
                resolve(ResultCode);
              }
            } else {
              // TODO: If error show dialog Ignore TimeStamp?
              // this.ImportProcesses(event, true);
            }
            sub.unsubscribe();
          }
        });
      });
    });
  }

  // // Config.Export
  //     public class ExportCommand : IHaveResult<ExportResult>
  //     {
  //         public DateTime? LastModifyTimeStamp { get; set; }
  //     }
  //     public class ExportResult : ICommandResult
  //     {
  //         public string B64Data { get; set; }
  //     }
  //
  //     // Config.Import
  //     public class ImportCommand : IHaveResult<ImportResult>
  //     {
  //         [Required]
  //         public string B64Data { get; set; }
  //         public bool IgnoreTimeStamp { get; set; }
  //     }
  //     public class ImportResult : ICommandResult
  //     {
  //     }

  // endregion

  // region Errors
  // Получить список ошибок Command
  getErrors(Type: string, TimeStamp?: string, Count?: number): Promise<ErrorOperation[]> {
    const GetErrors = new Request();
    switch (Type) {
      case 'Command': {
        GetErrors.CorrelationId = 'GetCommandErrors_' + ((Math.random() * (999)).toString());
        GetErrors.Payload.Type = 'Observer.GetCommandErrors';
        GetErrors.Payload.Payload = {
          TimeStamp, Count
        };
        break;
      }
      case 'Result': {
        GetErrors.CorrelationId = 'GetCommandResultErrors_' + ((Math.random() * (999)).toString());
        GetErrors.Payload.Type = 'Observer.GetCommandResultErrors';
        GetErrors.Payload.Payload = {
          TimeStamp, Count
        };
        break;
      }
      case 'Event': {
        GetErrors.CorrelationId = 'GetEventErrors_' + ((Math.random() * (999)).toString());
        GetErrors.Payload.Type = 'Observer.GetEventErrors';
        GetErrors.Payload.Payload = {
          TimeStamp, Count
        };
        break;
      }
      case 'WFM': {
        GetErrors.CorrelationId = 'GetWfmErrors_' + ((Math.random() * (999)).toString());
        GetErrors.Payload.Type = 'Observer.GetWfmErrors';
        GetErrors.Payload.Payload = {
          TimeStamp, Count
        };
        break;
      }
      case 'Other': {
        GetErrors.CorrelationId = 'GetOtherErrors' + ((Math.random() * (999)).toString());
        GetErrors.Payload.Type = 'Observer.GetOtherErrors';
        GetErrors.Payload.Payload = {
          TimeStamp, Count
        };
        break;
      }
    }
    this.ws.sendMessage(GetErrors, true);
    return new Promise<ErrorOperation[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetErrors.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.ErrorOperations.forEach((item: ErrorOperation) => {
                item['LocaleTime'] = new Date(item.TimeStamp).toLocaleString() + '.' + new Date(item.TimeStamp).getMilliseconds();
                item.Headers = JSON.stringify(item.Headers, null, 2);
                item.Payload = JSON.stringify(item.Payload, null, 2);
                item.Exception = JSON.stringify(item.Exception, null, 2);
              });
              resolve(Result.ErrorOperations);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Повторить операцию
  resendOperation(CorrelationId: string): Promise<string> {
    const ResendOperation = new Request();
    ResendOperation.CorrelationId = 'ResendOperation_' + ((Math.random() * (999)).toString());
    ResendOperation.Payload.Type = 'Observer.Resend';
    ResendOperation.Payload.Payload = {
      CorrelationId
    };
    this.ws.sendMessage(ResendOperation, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ResendOperation.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              this.app.say('accent', ResultCode);
              resolve(ResultCode);
            } else {
              reject(JSON.stringify(Error.Code, null, 2));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Повторить операцию с новыми параметрами
  resendOperationWithNewData(CorrelationId: string, Payload): Promise<string> {
    const ResendOperationWithNewData = new Request();
    ResendOperationWithNewData.CorrelationId = 'ResendOperationWithNewData_' + ((Math.random() * (999)).toString());
    ResendOperationWithNewData.Payload.Type = 'Observer.ResendWithNewData';
    ResendOperationWithNewData.Payload.Payload = {
      CorrelationId, Payload
    };
    this.ws.sendMessage(ResendOperationWithNewData, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ResendOperationWithNewData.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              this.app.say('accent', ResultCode);
              resolve(ResultCode);
            } else {
              reject(JSON.stringify(Error.Code, null, 2));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Сформировать ответ команды
  sendCommandResult(CorrelationId: string, CommandResult: { Result: object, Error: object, ResultCode: string }): Promise<string> {
    const SendCommandResult = new Request();
    SendCommandResult.CorrelationId = 'SendCommandResult_' + ((Math.random() * (999)).toString());
    SendCommandResult.Payload.Type = 'Observer.SendCommandResult';
    SendCommandResult.Payload.Payload = {
      CorrelationId, CommandResult: {
        Result: CommandResult.Result,
        Error: CommandResult.Error,
        ResultCode: CommandResult.ResultCode,
      }
    };
    this.ws.sendMessage(SendCommandResult, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === SendCommandResult.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              this.app.say('accent', ResultCode);
              resolve(ResultCode);
            } else {
              reject(JSON.stringify(Error.Code, null, 2));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удалить события из списка
  deleteNotHandled(CorrelationIds: string[]): Promise<string> {
    const DeleteNotHandled = new Request();
    DeleteNotHandled.CorrelationId = 'DeleteNotHandled_' + ((Math.random() * (999)).toString());
    DeleteNotHandled.Payload.Type = 'Observer.DeleteNotHandled';
    DeleteNotHandled.Payload.Payload = {
      CorrelationIds
    };
    this.ws.sendMessage(DeleteNotHandled, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === DeleteNotHandled.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              this.app.say('accent', 'Removed ' + Result.Count + ' error records');
              resolve(ResultCode);
            } else {
              reject(JSON.stringify(result.Payload, null, 2));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 2));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion
  // endregion
}
