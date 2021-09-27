import {Injectable} from '@angular/core';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AdminAreaService, File} from '../admin-area/admin-area.service';
import {AppService} from '../app/app.service';

export interface Type {
  Id: number,
  Name: string,
  Description: string
}

export interface GateType {
  Id: number;
  Name: string;
  FullName: string;
  Description: string;

  AcquiringSystems?: string;
  PayoutSystems?: string;
  AmountInMinorUnits?: boolean;
  AspEnabled?: boolean;
  AcquiringRatio?: number;
  PayoutRatio?: number;

  Logo?: string;
  File?: File;
  Files?: File[];

  TargetJurisdictions?: string;
  ProhibitedJurisdictions?: string;
  TargetIndustries?: string;
  ProhibitedIndustries?: string;
  AdditionalData?: {
    Available?: {
      Payouts: [{
        PaymentSystem: string;
        Currencies: string[];
        SuccessRatio: number;
        Fee: string;
      }?],
      Acquiring: [{
        PaymentSystem: string;
        Currencies: string[];
        SuccessRatio: number;
        Fee: string;
      }?],
    },
    Documentation: string;
  };
  Context?: string;
}

export interface Currency {
  Code: string;
  Country: string;
  Currency: string;
  Enabled: boolean;
  Id: number;
  MinorUnits: number;
  Number: string;
}

export interface Processor {
  Id: number,
  Name: string,
  Module: string,
  Scheme: any
}

export interface ErrorMapping {
  InternalCode?: string;
  Gate?: string;
  GateCode?: string;
  Code: string;
  Message: string;
  Description: string;
  Status: string;
  MapMessage: boolean;
}

enum Command {
  GetFeeTypes = 'References.FeeTypes.GetAll',
  GetOperTypes = 'References.OperTypes.GetAll',
  GetChannelType = 'References.ChannelTypes.GetAll',
  GetGateType = 'References.GateTypes.GetAll',
  UpdateGateTypes = 'References.GateTypes.Update',
  GetPaymentSystemType = 'References.PaymentSystemTypes.GetAll',
  GetRateProcessor = 'References.RateProcessorTypes.GetAll',
  GetCurrencies = 'References.CurrencyTypes.GetAvailable',
  GetTicketTypes = 'References.TicketTypes.GetAll',
  GetErrorMapping = 'Auth.ErrorMapping.GetAll',
  GetGateErrorMapping = 'GateProcessing.ErrorMapping.GetAll',
  DeleteErrorMapping = 'Auth.ErrorMapping.Delete',
  DeleteGateErrorMapping = 'GateProcessing.ErrorMapping.Delete',
  UpsertErrorMapping = 'Auth.ErrorMapping.Upsert',
  UpsertGateErrorMapping = 'GateProcessing.ErrorMapping.Upsert',
}

@Injectable({
  providedIn: 'root'
})
export class ReferencesService {
  public PROCESSORS_DATA: Processor[] = [];
  public FEE_TYPE_DATA: Type[] = [];
  public CHANNEL_TYPE_DATA: Type[] = [];
  public GATE_TYPE_DATA: Type[] = [];
  public OPERATION_TYPE_DATA: Type[] = [];
  public PAYMENT_SYSTEM_TYPE_DATA: Type[] = [];
  public ERROR_MAPPING_DATA: ErrorMapping[] = [];

  constructor(private app: AppService, private adapterInfo: AdapterInfoService, private admin: AdminAreaService, private ws: WebSocketService) {
  }

  // Получить список типов комиссий
  getFeeType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetFeeTypes,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список типов операций
  getOperationType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetOperTypes,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список типов каналов
  getChannelType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetChannelType,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список шлюзов
  getGateType(): Promise<GateType[]> {
    return new Promise<GateType[]>((resolve, reject) => {
      this.ws.Command(Command.GetGateType,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Изменить параметры шлюза
  updateGateType(Gate: GateType): Promise<GateType> {
    return new Promise<GateType>((resolve, reject) => {
      this.ws.Command(Command.UpdateGateTypes, Gate).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список платежных систем
  getPaymentSystemType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetPaymentSystemType,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список процессоров
  getProcessors(): Promise<Processor[]> {
    return new Promise<Processor[]>((resolve, reject) => {
      this.ws.Command(Command.GetRateProcessor, {})
        .then(result => {
          resolve(result.Views);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить список доступных валют
  getCurrencies(): Promise<Currency[]> {
    return new Promise<Currency[]>((resolve, reject) => {
      this.ws.Command(Command.GetCurrencies, {})
        .then(result => {
          resolve(result.Views);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить список доступных типов тикетов
  getTicketTypes(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetTicketTypes, {})
        .then(result => {
          resolve(result.Views);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить список карт ошибок
  getErrorMapping(): Promise<ErrorMapping[]> {
    return new Promise<ErrorMapping[]>((resolve, reject) => {
      this.ws.Command(Command.GetErrorMapping,
        {}).then(result => {
        resolve(result.ErrorMappingInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getGateErrorMapping(Gate: string): Promise<ErrorMapping[]> {
    return new Promise<ErrorMapping[]>((resolve, reject) => {
      this.ws.Command(Command.GetGateErrorMapping,
        {Gate}).then(result => {
        resolve(result.ErrorMappings);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить карту ошибок
  deleteErrorMapping(InternalCode: string): Promise<ErrorMapping> {
    return new Promise<ErrorMapping>((resolve, reject) => {
      this.ws.Command(Command.DeleteErrorMapping, {InternalCode})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  deleteGateErrorMapping(Gate: string, GateCode: string): Promise<ErrorMapping> {
    return new Promise<ErrorMapping>((resolve, reject) => {
      this.ws.Command(Command.DeleteGateErrorMapping, {Gate, GateCode})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Добавить/Изменить карту ошибок
  upsertErrorMapping(ErrorMapping: ErrorMapping): Promise<ErrorMapping> {
    return new Promise<ErrorMapping>((resolve, reject) => {
      this.ws.Command(Command.UpsertErrorMapping, ErrorMapping)
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  upsertGateErrorMapping(ErrorMapping: ErrorMapping): Promise<ErrorMapping> {
    return new Promise<ErrorMapping>((resolve, reject) => {
      this.ws.Command(Command.UpsertGateErrorMapping, ErrorMapping)
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }


  // Паша Куклев, [24 Sep 2021, 10:04:20]:
  // ...    public class DeleteErrorMappingCommand
  //     {
  //         [Required]
  //         [MinLength(3)]
  //         public string Gate { get; set; }
  //
  //         [Required]
  //         [MinLength(3)]
  //         public string GateCode { get; set; }
  //
  //
  //     }
  //
  // public class UpsertErrorMappingCommand
  //     {
  //         [Required]
  //         [MinLength(3)]
  //         public string Gate { get; set; }
  //
  //         [Required]
  //         [MinLength(3)]
  //         public string GateCode { get; set; }
  //
  //
  //         [Required]
  //         [MinLength(3)]
  //         public string Code { get; set; }
  //         [Required]
  //         public string Message { get; set; }
  //
  //         public string Description { get; set; }
  //
  //         [Required]
  //         [MinLength(3)]
  //         public string Status { get; set; }
  //
  //
  //     }
  //
  // public class GetAllGateErrorMappingCommand
  //     {
  //         [Required]
  //         [MinLength(3)]
  //         public string Gate { get; set; }
  //     }
  //
  // public class GetAllGateErrorMappingResult
  //     {
  //         public ErrorMappingInfo[] ErrorMappings { get; set; }
  //     }
  //
  // public class ErrorMappingInfo
  //     {
  //         public string Gate { get; set; }
  //         public string GateCode { get; set; }
  //         public string Code { get; set; }
  //         public string Message { get; set; }
  //         public string Description { get; set; }
  //         public string Status { get; set; }
  //     }
}
