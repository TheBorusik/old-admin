import {Injectable} from '@angular/core';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AdminAreaService, File, Provider} from '../admin-area/admin-area.service';
import {AppService} from '../app/app.service';

export interface Type {
  Id: number,
  Name: string,
  Description: string
}

export interface GateType {
  Id: number;
  Name: string;
  Description: string;
}

export interface OperationTypeNode extends OperationType {
  Children: OperationTypeNode[];
}

export interface OperationType {
  Id: number;
  Name: string;
  Direction: string;
  Description: string;
}

export interface ErrorReference {
  Code: string;
  Message: string;
  ClientMessage: string;
  MapMessage: boolean;
  Description: string;
}

export interface ProviderType {
  Id: number;
  Name: string;
  Gate: string;
  Description: string;
  Settlements?: string;

  AdditionalFeatures?: string;
  Coverage?: string;
  PaymentMethods?: string;
  ProcessingCurrency?: string;
  Settlement?: string;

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
  ClientMessage: string;
  Description: string;
  Status: string;
  MapMessage: boolean;
  Patterns: PatternInfo[]
}


export interface PatternInfo {
  Priority: number;
  RegExp: string;
  Code: string;
  Message: string;
  MapMessage: boolean;

}

export interface PaymentMethod {
  Id: number;
  Name?: string;
  DisplayName?: string;
  GroupName?: string;
  Description?: string;
  File?: File;
  Attributes?: object;

  Templates?: CheckoutPageTemplate;
}

export interface PaymentMethodBinding {
  Id: number;
  PaymentMethodId: number;
  Gate: string;
  Direction: string;
  Operation: string;
  PaymentMethod: PaymentMethod;
}

export interface GateRestriction {
  Id: number;
  Gate: string;
  PaymentMethodBinding: PaymentMethodBinding;
  Currency: string;
}

export interface CheckoutPageTemplate {
  Pages: CheckoutPage[];
}

export interface CheckoutPage {
  Order: number,
  Name: string;
  Type: 'Form' | 'Redirect' | 'Barcode' | 'Qrcode' | 'Status' | 'Result';
  FieldGroups: CheckoutPageField[][];
  StatusCommand?: string;
  Submit?: {
    Name: string;
    Command: string;
  }
}

export interface CheckoutPageField {
  Name: string;
  Type: string;
  SelectorId: number;
  JPath: string;
  JPathMonth: string;
  JPathYear: string;
  Pattern: RegExp;
  Autocomplete: string;
  ColumnWidth: number;
  MobileColumnWidth: number;
  Minlength: string;
  Maxlength: string;
  Placeholder: string;
  Required: boolean;
}

enum Command {
  GetFeeTypes = 'References.FeeTypes.GetAll',
  GetOperTypes = 'References.OperTypes.GetAll',
  AddOperTypesGetRelatedData = 'References.OperTypes.Add.GetRelatedData',
  AddOperTypes = 'References.OperTypes.Add',
  UpdateOperTypes = 'References.OperTypes.Update', // На беке я реализовал этот метод , понадобиться в интерфейсе - добавить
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
  GetErrorMapReferences = 'GateProcessing.ErrorMapping.GetErrorMapReferences',

  // region Providers
  ReferencesProviderGetAll = 'References.Provider.GetAll',
  ReferencesProviderGetRelatedData = 'References.Provider.Add.GetRelatedData',
  ReferencesProviderAdd = 'References.Provider.Add',
  ReferencesProviderUpdate = 'References.Provider.Update',
  // endregion

  // region ProviderAccess
  ProviderAccessAdd = 'Merchants.ProviderAccess.Add',
  ProviderAccessGetRelatedData = 'Merchants.ProviderAccess.Add.GetRelatedData',
  ProviderChangeStatus = 'Merchants.ProviderAccess.ChangeStatus',
  // endregion

  ReferencesPaymentMethodTypesGetAll = 'References.PaymentMethodTypes.GetAll',
  ReferencesPaymentMethodTypesAdd = 'References.PaymentMethodTypes.Add',
  ReferencesPaymentMethodTypesGetRelatedData = 'References.PaymentMethodTypes.GetRelatedData',
  ReferencesPaymentMethodTypesUpdate = 'References.PaymentMethodTypes.Update',
  ReferencesPaymentMethodTypesDelete = 'References.PaymentMethodTypes.Delete',

  ReferencesCheckoutPageTemplatesGet = 'References.CheckoutPageTemplates.Get',
  ReferencesCheckoutPageTemplatesUpsert = 'References.CheckoutPageTemplates.Upsert',

  ReferencesPaymentMethodBindingsAdd = 'References.PaymentMethodBindings.Add',
  ReferencesPaymentMethodBindingsAddGetRelatedData = 'References.PaymentMethodBindings.Add.GetRelatedData',
  ReferencesPaymentMethodBindingsGetByGate = 'References.PaymentMethodBindings.GetByGate',
  ReferencesPaymentMethodBindingsDelete = 'References.PaymentMethodBindings.Delete',

  ReferencesGateProtocolFieldsGetRelatedData = 'References.Gate.ProtocolFields.GetRelatedData',
  ReferencesGateProtocolFieldsGet = 'References.Gate.ProtocolFields.Get',
  ReferencesGateProtocolFieldsUpdate = 'References.Gate.ProtocolFields.Update',
  ReferencesGateRestrictionsAddRelatedData = 'References.GateRestrictions.Add.GetRelatedData',
  ReferencesGateRestrictionsAdd = 'References.GateRestrictions.Add',
  ReferencesGateRestrictionsDelete = 'References.GateRestrictions.Delete',
  ReferencesGateRestrictionsGetByGate = 'References.GateRestrictions.Get',
}

@Injectable({
  providedIn: 'root'
})
export class ReferencesService {
  public PROCESSORS_DATA: Processor[] = [];
  public FEE_TYPE_DATA: Type[] = [];
  public CHANNEL_TYPE_DATA: Type[] = [];
  public GATE_TYPE_DATA: Type[] = [];
  public PROVIDER_DATA: Type[] = [];
  public OPERATION_TYPE_DATA: OperationType[] = [];
  public PAYMENT_SYSTEM_TYPE_DATA: Type[] = [];
  public PAYMENT_METHOD_TYPE_DATA: PaymentMethod[] = [];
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
  getOperationType(): Promise<{ Operations: OperationType[], OperationNodes: OperationTypeNode[] }> {
    return new Promise<{ Operations: OperationType[], OperationNodes: OperationTypeNode[] }>((resolve, reject) => {
      this.ws.Command(Command.GetOperTypes,
        {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавить связанных данных для тип операции
  addOperationTypeRelatedData(): Promise<any> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.AddOperTypesGetRelatedData,
        {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Добавить тип операции
  addOperationType(operation: OperationType): Promise<{ Model: OperationType }> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AddOperTypes, operation).then(result => {
        resolve(result.Views);
      }).catch(error => {
        0;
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

  getErrorMapReferences(): Promise<ErrorReference[]> {
    return new Promise<ErrorReference[]>((resolve, reject) => {
      this.ws.Command(Command.GetErrorMapReferences,
        {}).then(result => {
        resolve(result.ErrorReference);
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

  // Получить список провайдеров
  getProviders(): Promise<ProviderType[]> {
    return new Promise<ProviderType[]>((resolve, reject) => {
      this.ws.Command(Command.ReferencesProviderGetAll, {})
        .then(result => {
          resolve(result.Providers);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Создать провайдера
  getProviderRelatedData(): Promise<{ GateTypes: string[], Currencies: string[], PaymentMethodTypes: string[] }> {
    return new Promise<{ GateTypes: string[], Currencies: string[], PaymentMethodTypes: string[] }>((resolve, reject) => {
      this.ws.Command(Command.ReferencesProviderGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать провайдера
  addProvider(provider): Promise<{ ProviderId: number }> {
    return new Promise<{ ProviderId: number }>((resolve, reject) => {
      this.ws.Command(Command.ReferencesProviderAdd, provider).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Изменить параметры провайдера
  updateProvider(Provider: ProviderType): Promise<ProviderType> {
    return new Promise<ProviderType>((resolve, reject) => {
      this.ws.Command(Command.ReferencesProviderUpdate, {Model: Provider}).then(result => {
        resolve(result.Provider);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addProviderAccess(MercId: number, ProviderId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ProviderAccessAdd, {MercId, ProviderId}).then(result => {
        resolve(result.ProviderAccess);
      }).catch(error => {
        reject(error);
      });
    });
  }

  changeStatusProvider(MercId: number, ProviderAccessId: number): Promise<Provider> {
    return new Promise<Provider>((resolve, reject) => {
      this.ws.Command(Command.ProviderChangeStatus, {MercId, ProviderAccessId}).then(result => {
        resolve(result.ProviderAccess);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getRelatedProviderAccess(MercId: number): Promise<{
    GateTypes: GateType[]
    ProviderAccesses: Provider[]
    Providers: ProviderType[]
  }> {
    return new Promise<{
      GateTypes: []
      ProviderAccesses: []
      Providers: []
    }>((resolve, reject) => {
      this.ws.Command(Command.ProviderAccessGetRelatedData, {MercId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список платежных систем
  getPaymentSystemType(quiet?: boolean): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command(Command.GetPaymentSystemType,
        {}, quiet).then(result => {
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
  getCurrencies(quiet?: boolean): Promise<Currency[]> {
    return new Promise<Currency[]>((resolve, reject) => {
      this.ws.Command(Command.GetCurrencies, {}, quiet)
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

  // Получить список карт ошибок шлюза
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

  // Удалить карту ошибок шлюза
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

  // Добавить/изменить карту ошибок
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

  // Добавить/изменить карту ошибок шлюза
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

  // Способ оплаты связанные данные
  addPaymentMethodTypes(PaymentMethod: PaymentMethod): Promise<PaymentMethod> {
    return new Promise<PaymentMethod>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodTypesAdd, PaymentMethod)
        .then(result => {
          resolve(result.PaymentMethodType);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Добавить Способ оплаты
  getPaymentMethodTypesRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodTypesGetRelatedData, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить список всех способов оплаты
  getAllPaymentMethodTypes(): Promise<PaymentMethod[]> {
    return new Promise<PaymentMethod[]>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodTypesGetAll, {})
        .then(result => {
          resolve(result.PaymentMethodTypes);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Обновить существующий способ оплаты
  updatePaymentMethodTypes(PaymentMethod: PaymentMethod): Promise<PaymentMethod> {
    return new Promise<PaymentMethod>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodTypesUpdate, {Model: PaymentMethod})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Удалить способ оплаты
  deletePaymentMethodTypes(Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodTypesDelete, {PaymentMethodId: Id})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Добавить связь платежного метода и шлюза
  addPaymentMethodBinding(PaymentMethodBinding: any): Promise<PaymentMethodBinding> {
    return new Promise<PaymentMethodBinding>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodBindingsAdd, PaymentMethodBinding)
        .then(result => {
          resolve(result.PaymentMethodView);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить связи платежных систем со шлюзом
  getPaymentMethodBindingsByGate(Gate): Promise<PaymentMethodBinding[]> {
    return new Promise<PaymentMethodBinding[]>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodBindingsGetByGate, {Gate})
        .then(result => {
          resolve(result.PaymentMethodViews);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // ReferencesPaymentMethodBindingsAddGetRelatedData = 'References.PaymentMethodBindings.Add.GetRelatedData',
  getRelatedDataPaymentMethodBinding(Gate: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodBindingsAddGetRelatedData, {Gate})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  getRelatedDataGateRestrictions(Id: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateRestrictionsAddRelatedData, {Gate: Id})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  getGateRestrictions(Gate): Promise<GateRestriction[]> {
    return new Promise<GateRestriction[]>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateRestrictionsGetByGate, {Gate})
        .then(result => {
          resolve(result.GateRestrictions);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  addGateRestriction(restriction): Promise<GateRestriction> {
    return new Promise<GateRestriction>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateRestrictionsAdd, restriction)
        .then(result => {
          resolve(result.GateRestriction);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  deleteGateRestriction(Id): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateRestrictionsDelete, {Id})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // ReferencesGateProtocolFieldsGetRelatedData = 'References.Gate.ProtocolFields.GetRelatedData',
  getRelatedDataGateProtocolFields(Gate): Promise<{ ProtocolFieldStructure: { Name: string; Type: string; Required: boolean; Options?: string[] }[] }> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateProtocolFieldsGetRelatedData, {Gate})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // ReferencesGateProtocolFieldsGet = 'References.Gate.ProtocolFields.Get',
  getGateProtocolFields(Gate): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateProtocolFieldsGet, {Gate})
        .then(result => {
          resolve(result.ProtocolFields);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // ReferencesGateProtocolFieldsUpdate = 'References.Gate.ProtocolFields.Update',
  updateGateProtocolFields(Gate: string, ProtocolFields: any[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReferencesGateProtocolFieldsUpdate, {Gate, ProtocolFields})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Удалить связь платежной системы со шлюзом
  deletePaymentMethodBinding(PaymentMethodBindingId): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.ReferencesPaymentMethodBindingsDelete, {PaymentMethodBindingId})
        .then(result => {
          resolve(result.PaymentMethodBindings);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Получить шаблоны платежного метода
  getCheckoutPageTemplates(PaymentMethodId: number): Promise<CheckoutPageTemplate> {
    return new Promise<CheckoutPageTemplate>((resolve, reject) => {
      this.ws.Command(Command.ReferencesCheckoutPageTemplatesGet, {PaymentMethodId})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // Обновить или создать шаблон платежного метода
  upsertCheckoutPageTemplates(PaymentMethodId: number, TemplateData: CheckoutPageTemplate): Promise<CheckoutPageTemplate> {
    return new Promise<CheckoutPageTemplate>((resolve, reject) => {
      this.ws.Command(Command.ReferencesCheckoutPageTemplatesUpsert, {PaymentMethodId, TemplateData})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

}
