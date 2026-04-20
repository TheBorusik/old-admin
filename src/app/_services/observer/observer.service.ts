import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {Command} from '../web-socket/socket-model';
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
  DownTime?: string;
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
  TransactionId?: number;
}

export interface AdapterConfiguration {
  AdapterType: string;
  ConfigurationId: string;
  Name: string;
  Description: string;
  Enabled: boolean;
  Exported: boolean;
  IsDefault: boolean;
  ConfigSections?: Section[];
  SelectedSection?: Section;
  CompleteData?: any;
}

export interface AdapterType {
  AdapterType: string;
  MaxInstances: number;
  Exported: boolean;
  Configurations?: AdapterConfiguration[];
}

export interface Section {
  SectionId: string;
  ConfigurationId?: string;
  Name: string;
  DisplayName?: string;
  Inherited: string;
  BuildTable: string;
  BuildRules: string;
  JsonData: string;
  Locked?: boolean;
  CompleteJsonData?: string;
  ModifyTimeStamp?: string;
}

export interface Table {
  Name: string;
  ExportedData: boolean;
  ModifyTimeStamp: string;
}

export interface FieldInfo {
  FieldType: string;
  ColumnName: string;
  TableFieldOrder: number;
  FilterName: string;
  FieldName: string;
  IsPrimaryKey: boolean;
}

export interface CommandInfo {
  CommandSchema: any;
  Request?: any;
  Hash: string;
  IsFront: boolean;
  Name: string;
  ResultSchema: any;
  Response?: any;
  TimeStamp: string;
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

  // region Adapter States
  // Получить список адаптеров
  getSystemServices(): Promise<AdapterHealth[]> {
    return new Promise<AdapterHealth[]>((resolve, reject) => {
      this.ws.Command(Command.ObserverAdaptersHealthGet, {}).then(result => {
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
            item.StartTime = new Date(item.StartTime).toLocaleString('RU');
          }
          if (item.DownTime) {
            item.DownTime = new Date(item.DownTime).toLocaleString('RU');
          }
          if (item.LastStateUpdateTime) {
            item.LastStateUpdateTime = new Date(item.LastStateUpdateTime).toLocaleString('RU');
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
      this.ws.Command(Command.ObserverAdapterHealthDelete, {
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
      this.ws.Command(Command.AdapterTypesGet, {}).then(result => {
        resolve(result.AdapterTypes);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать/Изменить тип адаптера
  upsertAdapterType(AdapterType: AdapterType): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterTypesUpsert, AdapterType).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить тип адаптера
  deleteAdapterType(AdapterType: AdapterType): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterTypesDelete, {AdapterType: AdapterType.AdapterType}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список конфигураций типа адаптера
  getAdapterConfiguration(AdapterType: string): Promise<AdapterConfiguration[]> {
    return new Promise<AdapterConfiguration[]>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationGet, {AdapterType}).then(result => {
        resolve(result.Configurations);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать конфигурацию адаптера
  createAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<AdapterConfiguration>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationCreate, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать базовую Back конфигурацию адаптера
  createBaseBackAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationCreateBaseBack, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать базовую Front конфигурацию адаптера
  createBaseFrontAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationCreateBaseFront, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Клонировать конфигурацию
  cloneAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationClone, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Клонировать наследие конфигурации
  cloneInheritedAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationCloneInherited, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить конфигурацию адаптера
  updateAdapterConfiguration(AdapterConfigurations: AdapterConfiguration): Promise<AdapterConfiguration> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationUpdate, AdapterConfigurations).then(result => {
        resolve(result.ConfigurationInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить конфигурацию адаптера
  setDefaultConfiguration(ConfigurationId: string): Promise<AdapterConfiguration[]> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationSetDefault, {ConfigurationId}).then(result => {
        resolve(result.Configurations);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить конфигурацию адаптера
  deleteAdapterConfiguration(ConfigurationId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdapterConfigurationDelete, {ConfigurationId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить секции конфигурации
  getConfigurationSection(ConfigurationId: string): Promise<Section[]> {
    return new Promise<Section[]>((resolve, reject) => {
      this.ws.Command(Command.SectionGet, {ConfigurationId}).then(result => {
        resolve(result.ConfigurationSections);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать секцию конфигурации
  createSection(Section: Section): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.SectionCreate, Section).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить секцию конфигурации
  updateSection(Section): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.SectionUpdate, Section).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить секцию конфигурации
  deleteSection(SectionId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.SectionDelete, {SectionId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить скомпелированную секцию
  getLastModifySection(SectionId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.CompletedSectionDataGet, {SectionId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить скомпелированную конфигурацию
  getCompleteConfiguration(ConfigurationId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ConfigurationGet, {ConfigurationId}).then(result => {
        resolve(result.JsonConfiguration);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить базовые секции
  getBaseSection(): Promise<Section[]> {
    return new Promise<Section[]>((resolve, reject) => {
      this.ws.Command(Command.SectionBaseGet, {}).then(result => {
        resolve(result.ConfigurationSections);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Экспортировать конфигурации
  ExportConfiguration(LastModifyTimeStamp?: string) {
    this.ws.Command(Command.ConfigExport, {LastModifyTimeStamp: LastModifyTimeStamp ? LastModifyTimeStamp : null})
      .then(result => {
        const Mime = 'application/octet-stream';
        const a = document.createElement('a');
        a.href = 'data:' + Mime + ';base64,' + result.B64Data;
        a.download = result.FileName;
        a.click();
      })
      .catch(() => {
      });
  }

  // Импортировать конфигурации
  ImportConfiguration(event, IgnoreTimeStamp?: boolean): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.app.onFileHandler('browse', event).then(fileList => {
        this.ws.Command(Command.ConfigImport, {
          B64Data: fileList[0]['Body'],
          IgnoreTimeStamp
        }).then(() => {
          resolve('Success');
        }).catch(error => {
          reject(error);
        });
      });
    });
  }

  // endregion

  // region Table Data Configure
  // Получить список всех таблиц
  getAllTables(): Promise<Table[]> {
    return new Promise<Table[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllTables, {}).then(result => {
        resolve(result.Tables);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список всех полей таблицы
  getMetaTable(TableName: string): Promise<FieldInfo[]> {
    return new Promise<FieldInfo[]>((resolve, reject) => {
      this.ws.Command(Command.GetTableMeta, {TableName}).then(result => {
        resolve(result.FieldInfos);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список данных таблицы
  getDataTable(TableName: string): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) => {
      this.ws.Command(Command.GetTableData, {TableName}).then(result => {
        resolve(result.Data);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertTableData(TableName: string, Data: object[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.UpsertTableData, {TableName, Data}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteTableData(TableName: string, Data: object[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.DeleteTableData, {TableName, Data}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Errors
  // Получить список ошибок Command
  getErrors(Type: string, TimeStamp?: string, Count?: number): Promise<ErrorOperation[]> {
    return new Promise<ErrorOperation[]>((resolve, reject) => {
      let GetErrors: string;
      switch (Type) {
        case 'Command': {
          GetErrors = Command.ObserverCommandErrorsGet;
          break;
        }
        case 'Result': {
          GetErrors = Command.ObserverCommandResultErrorsGet;
          break;
        }
        case 'Event': {
          GetErrors = Command.ObserverEventErrorsGet;
          break;
        }
        case 'WFM': {
          GetErrors = Command.ObserverWfmErrorsGet;
          break;
        }
        case 'Other': {
          GetErrors = Command.OtherErrorsGet;
          break;
        }
      }
      this.ws.Command(GetErrors, {TimeStamp, Count}).then(result => {
        result.ErrorOperations.forEach((item: ErrorOperation) => {
          item['LocaleTime'] = new Date(item.TimeStamp).toLocaleString('RU') + '.' + new Date(item.TimeStamp).getMilliseconds();
          item.Headers = JSON.stringify(item.Headers, null, 2);
          item.Payload = JSON.stringify(item.Payload, null, 2);
          item.Exception = JSON.stringify(item.Exception, null, 2);
        });
        resolve(result.ErrorOperations);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Повторить операцию
  resendOperation(CorrelationId: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ObserverResend, {CorrelationId}).then(() => {
        this.app.say('accent', 'Success');
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Повторить операцию с новыми параметрами
  resendOperationWithNewData(CorrelationId: string, Payload): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ObserverResendWithNewData, {CorrelationId, Payload}).then(() => {
        this.app.say('accent', 'Success');
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Сформировать ответ команды
  sendCommandResult(CorrelationId: string, CommandResult: { Result: object, Error: object, ResultCode: string }): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ObserverSendCommandResult, {
        CorrelationId, CommandResult: {
          Result: CommandResult.Result,
          Error: CommandResult.Error,
          ResultCode: CommandResult.ResultCode,
        }
      }).then(() => {
        this.app.say('accent', 'Success');
        resolve('Success');
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить события из списка
  deleteNotHandled(CorrelationIds: string[]): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ObserverDeleteNotHandled, {CorrelationIds})
        .then(result => {
          this.app.say('accent', 'Removed ' + result.Count + ' error records');
          resolve('Success');
        }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  getCommands(IsFront: boolean): Promise<CommandInfo[]> {
    return new Promise<CommandInfo[]>((resolve, reject) => {
      this.ws.Command(Command.ObserverCommandsGet, {IsFront})
        .then(result => {
          resolve(result.CommandInfo);
        }).catch(error => {
        reject(error);
      });
    });
  }
}
