import {Injectable} from '@angular/core';
import {Command, Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {HttpClient} from '@angular/common/http';
import {MatTableDataSource} from '@angular/material/table';
import {CrudModel} from '../crud/crud.service';

export interface Merchant {
  Id: number;
  AdminId: number;
  Name: string;
  Company: string;
  CompanyEng: string;
  AgreementNumber: string;
  AgreementDate: string;
  INN: string;
  OKPP: string;
  OGRN: string;
  License: string;
  DirectorName: string;
  DirectorSurname: string;
  Phone: string;
  Email: string;
  Enabled: boolean;
  AdditionalInfo: string;
  Created: string;
  Updated: string;
  ViewAgreementDate?: string;

  UnreadMessage?: number;

  TicketSource?: MatTableDataSource<Ticket>;
  WebsiteSource?: MatTableDataSource<Auth>;
  OperatorSource?: MatTableDataSource<Operator>;
  TransactionSource?: MatTableDataSource<Transaction>;
  LimitsSource?: MatTableDataSource<Indicator>;

  expandedWebsite?: Auth;
  expandedSetting?: AuthSetting;
  expandedTicket?: Ticket;
  expandedTransaction?: Transaction;
}

export interface Auth {
  Name: string;
  Surname: string;
  FailedUrl: string;
  SuccessUrl: string;
  AuthId: number;
  MercId: number;
  Enabled: boolean;
  EcomAllowed: boolean;
  HybridAllowed: boolean;
  ClientPublicKey: string;
  AdditionalData: string;
  Created: string;
  Updated: string;
  SettingSource?: MatTableDataSource<AuthSetting>;
}

export interface Operator {
  AuthId: number;
  MercId: number;
  Name: string;
  Surname: string;
  Email: string;
  Phone: string;
  Enabled: boolean;
  AdditionalData: string;
  Created: string;
  Updated: string;
}

export interface AccountingType {
  AccountingTypeId: number;
  Name: string;
  Enabled: string;
  Description: string;
}

export interface Account {
  AccountId: number;
  AccountingType: string;
  Name: string;
  RestAmount: any;
  ExecutiveAmount: any;
  Enabled: boolean;
  AccountType: string;
  Currency: string;
  Attribute: string;
}

export interface Terminal {
  Id: number;
  MercId: number;
  TerminalId: number;
  TerminalName: string;
  TerminalAccessId: number;
  AccessName: string;
  Name: string;
  Created: string;
  Updated: string;
  Gate: string;
  Currency: string;
  Settings: string;
  Account: string;
  RollingReserveAccount: string;
  ChargebackAccount: string;
  FraudSettingId: number;
  Enabled: boolean;
}

export interface AuthSetting {
  Id: number;
  MercId: number;
  Name: string;
  AuthId: number;
  TerminalId: number;
  TerminalAccessId: number;
  Gate: string;
  Mps: string;
  Channel: string;
  OperType: string;
  Currency: string;
  Country: string;
  Account: string;
  OnlineEcomEnabled: boolean;
  OnlineP2PEnabled: boolean;
  OnlineDirectEnabled: boolean;
  AdditionalData: string;
  Enabled: boolean;
  Created: string;
  Updated: string;
  RateSource?: MatTableDataSource<Rate>;
}

export interface GateAccess {
  Created: string;
  Enabled: boolean;
  Gate: string;
  Id: number;
  MercId: number;
  Name: string;
  State: string;
  Updated: string;
}

export interface CommonFee {
  Id: number;
  Name: string;
  Formula: number;
  BeginDate: string;
  EndDate: string;
  MercId?: number,
  AuthId?: number,
  Operation: string,
  PaymentSystem: string,
  Gate: string,
  Channel: string,
  Currency: string,
  Country: string,
  RateData: RateData[]
}

export interface RateData {
  Rate: string;
  Min?: string;
  Max?: string;
  Fix?: string;
  Currency?: string;
  RightOperator?: string;
  LeftOperator?: string;
  LeftAmount?: number;
  RightAmount?: number;
}


export interface Rate {
  // ParentId: number;
  // RateId: number;
  // UserSettingId: number;
  // FeeName: string;
  // DateBegin: string;
  // DateEnd: string;
  // Context: {
  //   Rate: string;
  //   FixRate: string;
  //   MinSum: string;
  //   MaxSum: string;
  //   FixSum: string;
  // };
  // Processor: string;
  Id: number;
  SettingId: number;
  Name: string;
  Rate: string;
  Min: string;
  Max: string;
  BeginAmount: string;
  EndAmount: string;
  Currency: string;
  RightOperator: string;
  LeftOperator: string;
  Formula: string;
  BeginDate: string;
  EndDate: string;
  TimeOfAction?;
}

export interface Api {
  Id: number;
  Json: string;
}

export interface Fraud {
  Id: number;
  Name: string;
  Description: string;
  MercId: number;
  Settings: string;
}

export interface Order {
  ToolzoId: number;
  TransactionId: string;
  ExtId: string;
  Website: string;
  MerchantId: number;
  DateTime: string;
  ExecDateTime: string;
  UpdateDateTime: string;
  Amount: any;
  TotalFee?: any;
  State: string;
  StatusDescription: string;
  AdditionalInfo: object;
  Rrn: string;
  Arn: string;
  Provider: string;
  Channel: string;
  Currency: string;
  Terminal: string;
  PaymentSystem: string;
  PaymentMethod: string;
  Description: string;
  CardNumber: string;
  CardHolder: string;
  Country: string;
  CardHolderEmail: string;
  CardHolderPhone: string;
  CardIssuingBank: string;
  Eci: string;
  IpAddress: string;
}

export interface Chargeback {
  CaseId: string;
  Amount: number;
  ClaimType: string;
  Code: string;
  CreationDate: string;
  Currency: string;
  Deadline: string;
  TransactionDate: string;
  TransactionId: string;
  Category: string;
  AcquiringFee: number;
  AcquiringFeeCurrency: string;
  Fee: number;
  FeeCurrency: string;
  MercId: number;
  AuthId: number;
  OrderId: number;
  Order?: Order;
  Errors: [];
}

export interface Ticket {
  Id: number;
  AuthId: number;
  OperatorName: string;
  MercId: number;
  MerchantName: string;
  Website: string;
  WorkId: string;
  WorkName: string;
  Type: string;
  Reason: string;
  Status: string;
  Description: string;
  Created: string;
  Updated: string;
  UnreadedCount: number;
  AdditionalData: any;
  Messages?: TicketMessage[];
  Files?: File[];
}

export interface TicketMessage {
  Id: number;
  TicketId: number;
  AuthId: number;
  From: string;
  Text: string;
  Created: string;
  Files: File[];
  MerchantReaded: boolean;
  SupportReaded: boolean;
  Time?: string;
}

export interface File {
  StoreId: string;
  FileName: string;
  FileType: string;
  Description: string;
  FileLink?: string;
  DateTime?: string;
}

export interface Transaction {
  AdditionalInfo: any;
  DateTime: string;
  ExecDateTime: string;
  TransactionId: string;
  ExtId: string;
  Website: string;
  TransactionMethod: string;
  State: string;
  PaymentSystem: string;
  CardNumber: string;
  Currency: string;
  Eci: string;
  MerchantId: number;
  ToolzoId: number;
  StatusDescription: string;
  UpdateDateTime: string;
  Provider: string;
  Terminal: string;
  Description: string;
  CardHolder: string;
  CardHolderEmail: string;
  CardHolderPhone: string;
  Country: string;
  CardIssuingBank: string;
  FixFee: any;
  PercentFee: any;
  TotalFeeRate: {
    FixRate: number,
    FixSum: number,
    MaxSum: number,
    MinSum: number,
    Rate: number,
  };
  FeeCurrency: string;
  RollingCurrency: string;
  PaymentMethod: string;
  Channel: string;
  IpAddress: string;
  Arn: string;
  Rrn: string;

  Amount: {
    Value: any;
    Currency: string;
    MinorUnits: number;
  };
  TotalFee: {
    Value: any;
    Currency: string;
    MinorUnits: number;
  };
  RollingReserve: {
    Value: any;
    Currency: string;
    MinorUnits: number;
  };
}

export interface Indicator {
  Id?: number,
  MercId: number,
  Enabled: boolean,
  OperType?: string
  Terminal?: number,
  Gate?: string,
  PaymentSystem?: string,
  Channel?: string,
  Currency?: string,
  CardNumber?: string
  Limit?: Limit;
}

export interface Limit {
  Id: number,
  IndicatorId: number,
  Type: string,
  Days: number,
  InitDate: string
  PeriodStart: string,
  PeriodEnd: string,
  CurrentAmount: any,
  MaxAmount: any,
  MinAmount: any,
  LimitAmount: any
}

export interface SMS {
  DateTime: string;
  GateName: string;
  Phone: string;
  SmscId: string;
  Status: string;
  Text: string;
  UpdateDateTime: string;
}

export interface Scheduled {
  Group: string;
  JobName: string;
  JobAction: string;
  JobContext: string;
  TriggerName: string;
  State: string;
  NextRun: string;
  PrevRun: string;
  NextRunView?: string;
  PrevRunView?: string;
  TTL?: string;
  Triggers: any[];
  TriggerSource?: MatTableDataSource<Scheduled>;
}

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {
  public GATEWAY_TERMINALS_DATA: Terminal[] = [];
  public GATEWAY_FRAUD_DATA: Fraud[] = [];
  public GATEWAY_ACCOUNTS_DATA: Account[] = [];
  public GATEWAY_CHARGEBACKS_DATA: Chargeback[] = [];
  public SYSTEM_USERS_DATA: Operator[] = [];

  public MerchantDetail: Merchant;
  public UserDetail: Auth;

  constructor(private ws: WebSocketService, public app: AppService, private http: HttpClient) {
  }

  // region Merchants

  // Получить дерево мерчантов
  getMerchantTree(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MerchantsGetTree, {})
        .then(result => resolve(result.Tree))
        .catch(error => reject(error));
    });
  }

  // Получить список всех мерчантов
  getMerchants(): Promise<Merchant[]> {
    return new Promise<Merchant[]>((resolve, reject) => {
      this.ws.Command(Command.MerchantsGetAll, {})
        .then(result => {
            result.Merchants.sort((a, b) => {
              if (a.MercId > b.MercId) {
                return 1;
              }
              if (a.MercId < b.MercId) {
                return -1;
              }
            });
            resolve(result.Merchants);
          }
        )
        .catch(error => reject(error));
    });
  }

  // Получить список пользователей мерчанта
  // getMerchantUsers(mercId: number): Promise<Auth[]> {
  //   return new Promise<Auth[]>((resolve, reject) => {
  //     this.ws.Command(Command.AuthsMerchantGet, {MercId: mercId})
  //       .then(result => resolve(result.Auths))
  //       .catch(error => reject(error));
  //   });
  // }

  // Получить список операторов мерчанта
  // getMerchantOperators(mercId: number): Promise<Operator[]> {
  //   return new Promise<Operator[]>((resolve, reject) => {
  //     this.ws.Command(Command.GetMerchantOperators, {MercId: mercId})
  //       .then(result => resolve(result.Operators))
  //       .catch(error => reject(error));
  //   });
  // }

  // Создать нового мерчанта
  createMerchant(merchant: Merchant): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MerchantsAdd, merchant)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Обновить существующего мерчанта
  updateMerchant(merchant: Merchant): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.ws.Command(Command.MerchantsUpdate, {
        Merchant: merchant,
        CreateHistory: true
      })
        .then(result => resolve(result.Merchant))
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки мерчанта
  merchantChangeActivity(mercId: number): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.ws.Command(Command.MerchantsChangeActivity, {MercId: mercId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  getAllGateAccesses(): Promise<GateAccess[]> {
    return new Promise<GateAccess[]>((resolve, reject) => {
      this.ws.Command(Command.GateAccessesGetAll, {})
        .then(result => resolve(result.Operators))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Limits

  createLimit(Operation: Indicator, Limit: Limit): Promise<Indicator> {
    return new Promise<Indicator>((resolve, reject) =>
      this.ws.Command(Command.LimitsAdd, {Operation, Limit})
        .then(result => resolve(result.Limit))
        .catch(error => reject(error))
    );
  }

  deleteLimit(MercId: number, Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) =>
      this.ws.Command(Command.LimitsDelete, {MercId, Id})
        .then(() => resolve('Success'))
        .catch(error => reject(error))
    );
  }

  limitChangeActivity(Id: number): Promise<Indicator> {
    return new Promise<Indicator>((resolve, reject) =>
      this.ws.Command(Command.LimitsChangeActivity, {Id})
        .then(result => resolve(result.Indicator))
        .catch(error => reject(error))
    );
  }

  getAllLimits(): Promise<Indicator[]> {
    return new Promise<Indicator[]>((resolve, reject) =>
      this.ws.Command(Command.LimitsGetAll, {})
        .then(result => resolve(result.Limits))
        .catch(error => reject(error))
    );
  }

  // endregion

  // region Users

  // Получить список пользователей API
  getAllAuths(): Promise<Auth[]> {
    return new Promise<Auth[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetAll, {})
        .then(result => resolve(result.Auths))
        .catch(error => reject(error));
    });
  }

  // Создать нового пользователя API
  addAuth(auth: Auth): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsAdd, auth)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Обновить существующего пользователя API
  updateAuth(auth: Auth): Promise<Auth> {
    return new Promise<Auth>((resolve, reject) => {
      this.ws.Command(Command.AuthsUpdate, {Auth: auth, CreateHistory: true})
        .then(result => resolve(result.Auth))
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки пользователя API
  authChangeActivity(authId: number): Promise<Auth> {
    return new Promise<Auth>((resolve, reject) => {
      this.ws.Command(Command.AuthsChangeActivity, {AuthId: authId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Transactions

  // Получить список активных операций
  getOrdersActivities(MercId: number, DateFrom: string, DateTo: string, Type: string, Count: number, OrderId?: number, Filter?): Promise<Transaction[]> {
    return new Promise<Transaction[]>((resolve, reject) => {
      this.ws.Command(Command.OrdersCurrentActivities,
        {MercId, DateFrom, DateTo, Type, Count, OrderId, Filter})
        .then(result => resolve(result.Orders))
        .catch(error => reject(error));
    });
  }

  // Получить список завершенных операций
  getOrderList(MercId: number, DateFrom: string, DateTo: string, Type: string, Count: number, OrderId?: number, Filter?): Promise<Transaction[]> {
    return new Promise<Transaction[]>((resolve, reject) => {
      this.ws.Command(Command.OrdersList,
        {MercId, DateFrom, DateTo, Type, Count, OrderId, Filter})
        .then(result => resolve(result.Orders))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Scheduler

  // Получить список заданий
  getSchedulerInformation(): Promise<Scheduled[]> {
    return new Promise<Scheduled[]>((resolve, reject) => {
      this.ws.Command(Command.SchedulerInformationGet, {})
        .then(result => resolve(result.Info))
        .catch(error => reject(error));
    });
  }

  // Создать задание
  addSchedulerJob(JobName, ProcessName, CommandName, JobData, CronTrigger, StartDate, EndDate): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerJobAdd,
        {
          JobName,
          ProcessName,
          CommandName,
          JobData,
          CronTrigger,
          StartDate,
          EndDate
        })
        .then(result => resolve(result.Jobs))
        .catch(error => reject(error));
    });
  }

  // Создать триггер
  addSchedulerTrigger(JobGroup, JobName, TriggerName, JobData, CronTrigger, StartDate, EndDate): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerTriggerAdd,
        {
          JobGroup,
          JobName,
          TriggerName,
          JobData,
          CronTrigger,
          StartDate,
          EndDate
        })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Удалить триггер
  deleteSchedulerTrigger(triggerName): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerTriggerDelete,
        {
          triggerName,
        })
        .then(result => resolve(result.Info))
        .catch(error => reject(error));
    });
  }

  // endregion

  // Повторить отправку вебхука
  resendCallback(OrderId: number, MercId: number) {
    this.ws.Command(Command.ResendCallback, {OrderId, MercId}).then(() => {
      this.app.say('accent', 'Callback by operation ' + OrderId + ' Resend', 10);
    }).catch();
  }

  // TODO: Next refactor >>>

  // region Settings

  // Получить справочники для настроек
  getCountries(): Promise<any> {
    return new Promise<CrudModel>((resolve, reject) =>
      this.ws.Command(Command.GetCountries, {})
        .then(result => resolve(result.Countries))
        .catch(error => reject(error))
    );
  }

// Получить справочники для rjvvbcbq
  getCommonFeeRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.FeeCommonRelatedData, {})
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  // Получить справочники для настроек
  getSettingRelatedData(MercId: number): Promise<any> {
    const GetSettingRelatedData = new Request();
    GetSettingRelatedData.CorrelationId = 'GetSettingRelatedData_' + ((Math.random() * (999)).toString());
    GetSettingRelatedData.Payload.Type = 'Settings.GetRelatedData';
    GetSettingRelatedData.Payload.Payload = {MercId};
    this.ws.sendMessage(GetSettingRelatedData, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetSettingRelatedData.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // // Получить список настроек
  // getAllSettings(): Promise<AuthSetting[]> {
  //   return new Promise<AuthSetting[]>((resolve, reject) => {
  //     this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.GetAll', {}).then(result => {
  //       resolve(result.Result.Auths);
  //     }).catch(error => {
  //       reject(error.Error.Message);
  //     });
  //   });
  // }

  // Получить список настроек пользователя
  // getUserSettings(AuthId: number): Promise<AuthSetting[]> {
  //   const GetAuthSetting = new Request();
  //   GetAuthSetting.CorrelationId = 'GetAuthSetting_' + ((Math.random() * (999)).toString());
  //   GetAuthSetting.Payload.Type = 'Settings.GetAuthSetting';
  //   GetAuthSetting.Payload.Payload = {AuthId};
  //   this.ws.sendMessage(GetAuthSetting, true);
  //   return new Promise<AuthSetting[]>((resolve, reject) => {
  //     const sub = this.ws.messages.subscribe(result => {
  //       if (result.CorrelationId === GetAuthSetting.CorrelationId) {
  //         if (result.Type === 'Response') {
  //           const {Payload: {Result, ResultCode, Error}} = result;
  //           if (ResultCode === 'Success') {
  //             Result.Settings.sort((a, b) => {
  //               if (a.Id > b.Id) {
  //                 return 1;
  //               }
  //               if (a.Id < b.Id) {
  //                 return -1;
  //               }
  //             });
  //             resolve(Result.Settings);
  //           } else {
  //             reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
  //           }
  //         } else {
  //           reject(result);
  //         }
  //         sub.unsubscribe();
  //       }
  //     });
  //   });
  // }

  // Создать новую настройку
  // createSetting(UserSetting): Promise<any> {
  //   const AddSetting = new Request();
  //   AddSetting.CorrelationId = 'AddSetting_' + ((Math.random() * (999)).toString());
  //   AddSetting.Payload.Type = 'Settings.Add';
  //   AddSetting.Payload.Payload = UserSetting;
  //   this.ws.sendMessage(AddSetting, true);
  //   return new Promise<any>((resolve, reject) => {
  //     const sub = this.ws.messages.subscribe(result => {
  //       if (result.CorrelationId === AddSetting.CorrelationId) {
  //         if (result.Type === 'Response') {
  //           const {Payload: {Result, ResultCode, Error}} = result;
  //           if (ResultCode === 'Success') {
  //             resolve(Result);
  //           } else {
  //             reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
  //           }
  //         } else {
  //           reject(result);
  //         }
  //         sub.unsubscribe();
  //       }
  //     });
  //   });
  // }

  createSettings = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.SettingsAddList, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  // Обновить существующую настройку
  updateSetting(UserSetting): Promise<AuthSetting> {
    const UpdateSetting = new Request();
    UpdateSetting.CorrelationId = 'UpdateSetting_' + ((Math.random() * (999)).toString());
    UpdateSetting.Payload.Type = 'Settings.Update';
    UpdateSetting.Payload.Payload = {
      Setting: UserSetting,
      CreateHistory: true
    };
    this.ws.sendMessage(UpdateSetting, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateSetting.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Setting);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });

    // return new Promise<AuthSetting>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.Update', {
    //     Setting: UserSetting,
    //     CreateHistory: true
    //   }).then(result => {
    //     resolve(result.Result.Setting);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Установить признак блокировки настройки
  settingChangeActivity(SettingId: number): Promise<AuthSetting> {
    const ChangeActivitySetting = new Request();
    ChangeActivitySetting.CorrelationId = 'ChangeActivitySetting_' + ((Math.random() * (999)).toString());
    ChangeActivitySetting.Payload.Type = 'Settings.ChangeActivity';
    ChangeActivitySetting.Payload.Payload = {SettingId};
    this.ws.sendMessage(ChangeActivitySetting, true);
    return new Promise<AuthSetting>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivitySetting.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Rates

  // Получить список индивидуальных комиссий
  getIndividualRates(setting: AuthSetting, mercId: number): Promise<Rate[]> {
    return new Promise<Rate[]>((resolve, reject) => {
      this.ws.Command(Command.FeeSettingGetAll, {
        MercId: mercId,
        Name: setting.Name,
        AuthId: setting.AuthId,
        Gate: setting.Gate,
        PaymentSystem: setting.Mps,
        Channel: setting.Channel,
        Operation: setting.OperType,
        Currency: setting.Currency,
        Country: setting.Country
      })
        .then(result => resolve(result.Fees))
        .catch(error => reject(error));
    });
  }



  // Создать новую общую комиссию
  addCommonFee(data: any): Promise<CommonFee> {
    return new Promise<CommonFee>((resolve, reject) => {
      this.ws.Command(Command.FeeCommonAdd, {...data})
        .then(result => resolve(result.Fees))
        .catch(error => reject(error));
    });
  }

  // Получить список индивидуальных комиссий
  getAllRates(UserSettingId: number): Promise<Rate[]> {
    return new Promise<Rate[]>((resolve, reject) => {
      this.ws.Command(Command.UserRatesGetBySetting, {UserSettingId})
        .then(result => resolve(result.Rates))
        .catch(error => reject(error));
    });
  }

  // Получить список всех комиссий
  getRateWorkingConfigures(FeeName: string): Promise<Rate[]> {
    return new Promise<Rate[]>((resolve, reject) => {
      this.ws.Command(Command.FeeRatesWorkingConfigures, {FeeName})
        .then(result => resolve(result.Rates))
        .catch(error => reject(error));
    });
  }



  // Создать новую комиссию
  // createRate(rate): Promise<Rate> {
  //   return new Promise<Rate>((resolve, reject) => {
  //     this.ws.Command(Command.RatesAdd, rate)
  //       .then(result => resolve(result.Rate))
  //       .catch(error => reject(error));
  //   });
  // }

  // Удалить комиссию
  deleteRate(RateId): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.RatesDelete, {RateId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Создать новую комиссию
  createIndividualRate(Rate, setting: AuthSetting, mercId: number): Promise<Rate> {
    return new Promise<Rate>((resolve, reject) => {
      this.ws.Command(Command.FeeSettingAdd, {
        Rate,
        SettingId:setting.Id,
        MercId: mercId,
        AuthId: setting.AuthId,
        Operation: setting.OperType,
        PaymentSystem: setting.Mps,
        Gate: setting.Gate,
        Channel: setting.Channel,
        Currency: setting.Currency,
        Country: setting.Country
      })
        .then(result => resolve(result.Fee))
        .catch(error => reject(error));
    });
  }

  createIndividualRates = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeSettingAddList, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  // Получить список общих комиссий
  getCommonRates(IncludeExpired: boolean): Promise<CommonFee[]> {
    return new Promise<CommonFee[]>((resolve, reject) => {
      this.ws.Command(Command.FeeCommonGetAll, {IncludeExpired})
        .then(result => resolve(result.Fees))
        .catch(error => reject(error));
    });
  }

  createCommonRates = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeCommonAdd, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  updateCommonRate = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeCommonUpdate, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  // endregion

  // region Operators

  // // Получить список пользователей личного кабинета
  getSystemOperators(): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      this.ws.Command('System.Operators.GetAll', {})
        .then(result => resolve(result.SupportOperators))
        .catch(error => reject(error));
    });
  }

  // Создать системного пользователя
  createSystemOperators(SystemOperator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command('System.Operators.Add', SystemOperator).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // System.Operators.Update
  systemOperatorsUpdate(SystemOperator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsUpdate, SystemOperator)
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // System.Operators.ChangeActivity
  systemOperatorChangeActivity(AuthId: number): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsChangeActivity, {AuthId})
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // System.Operators.ResetPassword
  systemOperatorsResetPassword(AuthId: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsResetPassword, {AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Создать нового пользователя личного кабинета
  createOperator(Operator: Operator): Promise<any> {
    const AddOperator = new Request();
    AddOperator.CorrelationId = 'AddOperator_' + ((Math.random() * (999)).toString());
    AddOperator.Payload.Type = 'Operators.Add';
    AddOperator.Payload.Payload = Operator;
    this.ws.sendMessage(AddOperator, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Обновить существующего пользователя личного кабинета
  updateOperator(Operator: Operator): Promise<Operator> {
    const UpdateOperator = new Request();
    UpdateOperator.CorrelationId = 'UpdateOperator_' + ((Math.random() * (999)).toString());
    UpdateOperator.Payload.Type = 'Operators.Update';
    UpdateOperator.Payload.Payload = {
      Operator: Operator,
      CreateHistory: true
    };
    this.ws.sendMessage(UpdateOperator, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Operator);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Operator>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.Update', {
    //     Operator: Operator,
    //     CreateHistory: true
    //   }).then(result => {
    //     resolve(result.Result.Operator);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Установить признак блокировки пользователя личного кабинета
  operatorChangeActivity(AuthId: number): Promise<Operator> {
    const ChangeActivityOperator = new Request();
    ChangeActivityOperator.CorrelationId = 'ChangeActivityOperator_' + ((Math.random() * (999)).toString());
    ChangeActivityOperator.Payload.Type = 'Operators.ChangeActivity';
    ChangeActivityOperator.Payload.Payload = {AuthId};
    this.ws.sendMessage(ChangeActivityOperator, true);
    return new Promise<Operator>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Сбросить пароль оператора
  resetOperatorPassword(AuthId: number) {
    const ResetOperatorPassword = new Request();
    ResetOperatorPassword.CorrelationId = 'ResetOperatorPassword_' + ((Math.random() * (999)).toString());
    ResetOperatorPassword.Payload.Type = 'Operators.ResetPasssword';
    ResetOperatorPassword.Payload.Payload = {AuthId};
    this.ws.sendMessage(ResetOperatorPassword, true);
    return new Promise<Operator>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ResetOperatorPassword.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Gates
  addGateAccess(MercId: number, Gate: string): Promise<GateAccess> {
    return new Promise<GateAccess>((resolve) => {
      this.ws.Command(Command.AddGateAccesses, {MercId, Gate}).then(result => {
        resolve(result);
      });
    });
  }

  // endregion

  // region Terminals

  // Получить список терминалов
  getTerminals(): Promise<Terminal[]> {
    const GetAllTerminals = new Request();
    GetAllTerminals.CorrelationId = 'GetAllTerminals_' + ((Math.random() * (999)).toString());
    GetAllTerminals.Payload.Type = 'Terminals.GetAll';
    GetAllTerminals.Payload.Payload = {};
    this.ws.sendMessage(GetAllTerminals, true);
    return new Promise<Terminal[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAllTerminals.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Terminals);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  getMerchantTerminals(MercId: number): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.ws.Command('Terminals.AvailableForMerchant', {MercId}).then(result => {
        resolve(result.Terminals);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных мерчанту терминалов
  getTerminalAccesses(MercId: number): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.GetByMerchant', {MercId}).then(result => {
        resolve(result.TerminalAccesses);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных мерчанту терминалов
  addTerminalAccesses(MercId: number, TerminalId: number, Name: string): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.Add', {MercId, TerminalId, Name}).then(result => {
        resolve(result.TerminalAccess);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить признак блокировки доступного терминала
  terminalAccessChangeActivity(TerminalAccessId) {
    const ChangeActivityTerminalAccess = new Request();
    ChangeActivityTerminalAccess.CorrelationId = 'ChangeActivityTerminalAccess_' + ((Math.random() * (999)).toString());
    ChangeActivityTerminalAccess.Payload.Type = 'TerminalAccesses.ChangeActivity';
    ChangeActivityTerminalAccess.Payload.Payload = {TerminalAccessId};
    this.ws.sendMessage(ChangeActivityTerminalAccess, true);
    return new Promise<Operator>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityTerminalAccess.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удалить доступный мерчанту терминал
  deleteTerminalAccesses(MercId: number, TerminalAccessId: number): Promise<Terminal> {
    const DeleteTerminalAccesses = new Request();
    DeleteTerminalAccesses.CorrelationId = 'DeleteTerminalAccesses_' + ((Math.random() * (999)).toString());
    DeleteTerminalAccesses.Payload.Type = 'TerminalAccesses.Delete';
    DeleteTerminalAccesses.Payload.Payload = {MercId, TerminalAccessId};
    this.ws.sendMessage(DeleteTerminalAccesses, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === DeleteTerminalAccesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(ResultCode);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Обновить существующий терминал аксесс
  updateTerminalAccess(TerminalAccess: Terminal): Promise<Terminal> {
    const UpdateTerminalAccesses = new Request();
    UpdateTerminalAccesses.CorrelationId = 'UpdateTerminalAccesses_' + ((Math.random() * (999)).toString());
    UpdateTerminalAccesses.Payload.Type = 'TerminalAccesses.Update';
    UpdateTerminalAccesses.Payload.Payload = {TerminalAccess};
    this.ws.sendMessage(UpdateTerminalAccesses, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateTerminalAccesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Создать новый терминал
  createTerminal(Terminal: Terminal): Promise<Terminal> {
    const AddTerminal = new Request();
    AddTerminal.CorrelationId = 'AddTerminal_' + ((Math.random() * (999)).toString());
    AddTerminal.Payload.Type = 'Terminals.Add';
    AddTerminal.Payload.Payload = Terminal;
    this.ws.sendMessage(AddTerminal, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddTerminal.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Terminal);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });

    // return new Promise<Terminal>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.Add', Terminal).then(result => {
    //     resolve(result.Result.Terminal);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Обновить существующий терминал
  updateTerminal(Terminal: Terminal): Promise<Terminal> {
    const UpdateTerminal = new Request();
    UpdateTerminal.CorrelationId = 'UpdateTerminal_' + ((Math.random() * (999)).toString());
    UpdateTerminal.Payload.Type = 'Terminals.Update';
    UpdateTerminal.Payload.Payload = {
      Terminal: Terminal,
      CreateHistory: true
    };
    this.ws.sendMessage(UpdateTerminal, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateTerminal.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Terminal);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });

    // return new Promise<Terminal>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.Update', {
    //     Terminal: Terminal,
    //     CreateHistory: true
    //   }).then(result => {
    //     resolve(result.Result.Terminal);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Установить признак блокировки терминала
  blockedTerminal(TerminalId: number): Promise<Terminal> {
    const ChangeActivityTerminal = new Request();
    ChangeActivityTerminal.CorrelationId = 'ChangeActivityTerminal_' + ((Math.random() * (999)).toString());
    ChangeActivityTerminal.Payload.Type = 'Terminals.ChangeActivity';
    ChangeActivityTerminal.Payload.Payload = {TerminalId};
    this.ws.sendMessage(ChangeActivityTerminal, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityTerminal.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });

    // return new Promise<Terminal>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.ChangeActivity', {TerminalId}).then(result => {
    //     resolve(result.Result);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // endregion

  // region Account

  // Получить список всех типов аккаунта
  getAccountingTypes(): Promise<AccountingType[]> {
    const GetAccountingTypes = new Request();
    GetAccountingTypes.CorrelationId = 'GetAccountingTypes_' + ((Math.random() * (999)).toString());
    GetAccountingTypes.Payload.Type = 'Accounting.AccountingType.GetAll';
    GetAccountingTypes.Payload.Payload = {};
    this.ws.sendMessage(GetAccountingTypes, true);
    return new Promise<AccountingType[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAccountingTypes.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.AccountingTypes);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список всех аккаунтов по типу
  getAccountsByType(AccountType: string, IncludeDisabled: boolean): Promise<Account[]> {
    const GetByAccountType = new Request();
    GetByAccountType.CorrelationId = 'GetByAccountType_' + ((Math.random() * (999)).toString());
    GetByAccountType.Payload.Type = 'Accounting.Accounts.GetByAccountType';
    GetByAccountType.Payload.Payload = {
      AccountType,
      IncludeDisabled
    };
    this.ws.sendMessage(GetByAccountType, true);
    return new Promise<Account[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetByAccountType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              Result.Accounts.forEach(item => {
                if (!item.Attribute) {
                  item.Attribute = JSON.stringify({}, null, 2);
                } else {
                  item.RestAmount = this.app.AmountFormatter(item.Currency).format(item.RestAmount / Math.pow(10, item.Attribute.MinorUnits? item.Attribute.MinorUnits : 0));
                  item.ExecutiveAmount = this.app.AmountFormatter(item.Currency).format(item.ExecutiveAmount / Math.pow(10, item.Attribute.MinorUnits? item.Attribute.MinorUnits : 0));
                  item.Attribute = JSON.stringify(item.Attribute, null, 2);
                }
              });
              Result.Accounts.sort((a, b) => {
                if (a.AccountId > b.AccountId) {
                  return -1;
                }
                if (a.AccountId < b.AccountId) {
                  return 1;
                }
              });
              resolve(Result.Accounts);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список всех аккаунтов
  getAccounts(): Promise<Account[]> {
    const GetAllAccount = new Request();
    GetAllAccount.CorrelationId = 'GetAllAccount_' + ((Math.random() * (999)).toString());
    GetAllAccount.Payload.Type = 'Accounts.GetAll';
    GetAllAccount.Payload.Payload = {};
    this.ws.sendMessage(GetAllAccount, true);
    return new Promise<Account[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAllAccount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Accounts);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список аккаунтов мерчанта
  getAccountByOwner(Owner, IncludeDisabled): Promise<Account[]> {
    const GetAccountByOwner = new Request();
    GetAccountByOwner.CorrelationId = 'GetAccountByOwner_' + ((Math.random() * (999)).toString());
    GetAccountByOwner.Payload.Type = 'Accounting.Accounts.GetByOwner';
    GetAccountByOwner.Payload.Payload = {
      AccountType: 'processing',
      Owner,
      IncludeDisabled
    };
    this.ws.sendMessage(GetAccountByOwner, true);
    return new Promise<Account[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAccountByOwner.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Accounts);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавить новый аккаунт
  addAccount(Account): Promise<Account> {
    const AddAccount = new Request();
    AddAccount.CorrelationId = 'AddAccount_' + ((Math.random() * (999)).toString());
    AddAccount.Payload.Type = 'Accounting.Accounts.Add';
    AddAccount.Payload.Payload = Account;
    this.ws.sendMessage(AddAccount, true);
    return new Promise<Account>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddAccount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Обновить существующий аккаунт
  updateAccount(Account): Promise<Account> {
    const UpdateAccount = new Request();
    UpdateAccount.CorrelationId = 'UpdateAccount_' + ((Math.random() * (999)).toString());
    UpdateAccount.Payload.Type = 'Accounting.Accounts.Update';
    UpdateAccount.Payload.Payload = Account;
    this.ws.sendMessage(UpdateAccount, true);
    return new Promise<Account>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateAccount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Account);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Установить признак блокировки аккаунта
  accountChangeActivity(AccountId: number) {
    const ChangeActivityAccount = new Request();
    ChangeActivityAccount.CorrelationId = 'ChangeActivityAccount_' + ((Math.random() * (999)).toString());
    ChangeActivityAccount.Payload.Type = 'Accounting.Accounts.ChangeActivity';
    ChangeActivityAccount.Payload.Payload = {AccountId};
    this.ws.sendMessage(ChangeActivityAccount, true);
    return new Promise<Operator>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityAccount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавить новый тип аккаунтов
  addAccountingType(AccountingType): Promise<AccountingType> {
    const AddAccountingType = new Request();
    AddAccountingType.CorrelationId = 'AddAccountingType_' + ((Math.random() * (999)).toString());
    AddAccountingType.Payload.Type = 'Accounting.AccountingType.Add';
    AddAccountingType.Payload.Payload = AccountingType;
    this.ws.sendMessage(AddAccountingType, true);
    return new Promise<AccountingType>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddAccountingType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.AccountingType);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Установить признак блокировки типа аккаунтов
  accountingTypeChangeActivity(AccountingTypeId: number): Promise<AccountingType> {
    const ChangeActivityAccountingType = new Request();
    ChangeActivityAccountingType.CorrelationId = 'ChangeActivityAccountingType_' + ((Math.random() * (999)).toString());
    ChangeActivityAccountingType.Payload.Type = 'Accounting.AccountingType.ChangeActivity';
    ChangeActivityAccountingType.Payload.Payload = {AccountingTypeId};
    this.ws.sendMessage(ChangeActivityAccountingType, true);
    return new Promise<AccountingType>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityAccountingType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  setRestAmount(AccountId: number, Amount: number): Promise<any> {
    const SetRestAmount = new Request();
    SetRestAmount.CorrelationId = 'SetRestAmount_' + ((Math.random() * (999)).toString());
    SetRestAmount.Payload.Type = 'Accounting.Accounts.Rest.Set';
    SetRestAmount.Payload.Payload = {
      AccountId,
      Amount
    };
    this.ws.sendMessage(SetRestAmount, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === SetRestAmount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  changeRestAmount(AccountId: number, Amount: number, Direction: string) {
    const ChangeRestAmount = new Request();
    ChangeRestAmount.CorrelationId = 'ChangeRestAmount_' + ((Math.random() * (999)).toString());
    ChangeRestAmount.Payload.Type = 'Accounting.Accounts.Rest.Change';
    ChangeRestAmount.Payload.Payload = {
      AccountId,
      Amount,
      Direction
    };
    this.ws.sendMessage(ChangeRestAmount, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeRestAmount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  setExecutiveAmount(AccountId, Amount) {
    const SetExecutiveAmount = new Request();
    SetExecutiveAmount.CorrelationId = 'SetExecutiveAmount_' + ((Math.random() * (999)).toString());
    SetExecutiveAmount.Payload.Type = 'Accounting.Accounts.Executive.Set';
    SetExecutiveAmount.Payload.Payload = {
      AccountId,
      Amount
    };
    this.ws.sendMessage(SetExecutiveAmount, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === SetExecutiveAmount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  changeExecutiveAmount(AccountId, Amount, Direction) {
    const ChangeExecutiveAmount = new Request();
    ChangeExecutiveAmount.CorrelationId = 'ChangeExecutiveAmount_' + ((Math.random() * (999)).toString());
    ChangeExecutiveAmount.Payload.Type = 'Accounting.Accounts.Executive.Change';
    ChangeExecutiveAmount.Payload.Payload = {
      AccountId,
      Amount,
      Direction
    };
    this.ws.sendMessage(ChangeExecutiveAmount, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeExecutiveAmount.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Configuration

  // Получить список API
  getApis(): Promise<Api[]> {
    const ConfigurationGetApis = new Request();
    ConfigurationGetApis.CorrelationId = 'ConfigurationGetApis_' + ((Math.random() * (999)).toString());
    ConfigurationGetApis.Payload.Type = 'Configuration.GetApis';
    ConfigurationGetApis.Payload.Payload = {};
    this.ws.sendMessage(ConfigurationGetApis, true);
    return new Promise<Api[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ConfigurationGetApis.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Apis);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region ExternalServices

  // Получить список фрод настроек
  getScanFraudAll(): Promise<Fraud[]> {
    const GetScanFraudGetAll = new Request();
    GetScanFraudGetAll.CorrelationId = 'GetScanFraudAll_' + ((Math.random() * (999)).toString());
    GetScanFraudGetAll.Payload.Type = 'ExternalServices.ScanFraud.GetAll';
    GetScanFraudGetAll.Payload.Payload = {};
    this.ws.sendMessage(GetScanFraudGetAll, true);
    return new Promise<Fraud[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetScanFraudGetAll.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.ScanFrauds);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список доступных мерчанту фрод настроек
  getScanFraudGetByMerchant(MercId: number): Promise<Fraud[]> {
    const GetScanFraudGetByMerchant = new Request();
    GetScanFraudGetByMerchant.CorrelationId = 'GetScanFraudByMerchant_' + ((Math.random() * (999)).toString());
    GetScanFraudGetByMerchant.Payload.Type = 'ExternalServices.ScanFraud.GetByMerchant';
    GetScanFraudGetByMerchant.Payload.Payload = {MercId};
    this.ws.sendMessage(GetScanFraudGetByMerchant, true);
    return new Promise<Fraud[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetScanFraudGetByMerchant.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.ScanFrauds);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Добавить фрод настройку
  addScanFraud(Fraud): Promise<Fraud> {
    const AddScanFraud = new Request();
    AddScanFraud.CorrelationId = 'AddScanFraud_' + ((Math.random() * (999)).toString());
    AddScanFraud.Payload.Type = 'ExternalServices.ScanFraud.Add';
    AddScanFraud.Payload.Payload = Fraud;
    this.ws.sendMessage(AddScanFraud, true);
    return new Promise<Fraud>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddScanFraud.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.ScanFraud);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Обновить фрод настройку
  updateScanFraud(Fraud: Fraud): Promise<Fraud> {
    const UpdateScanFraud = new Request();
    UpdateScanFraud.CorrelationId = 'UpdateScanFraud_' + ((Math.random() * (999)).toString());
    UpdateScanFraud.Payload.Type = 'ExternalServices.ScanFraud.Update';
    UpdateScanFraud.Payload.Payload = {ScanFraud: Fraud};
    this.ws.sendMessage(UpdateScanFraud, true);
    return new Promise<Fraud>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateScanFraud.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.ScanFraud);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Chargebacks

  // Проверить валидность чарджбэка
  validateChargeback(Chargeback: Chargeback): Promise<any> {
    const ChargebacksValidate = new Request();
    ChargebacksValidate.CorrelationId = 'ChargebacksValidate_' + ((Math.random() * (999)).toString());
    ChargebacksValidate.Payload.Type = 'AdminArea.ChargeBacks.Validate';
    ChargebacksValidate.Payload.Payload = Chargeback;
    this.ws.sendMessage(ChargebacksValidate, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChargebacksValidate.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else if (ResultCode === 'Error') {
              reject(ResultCode);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список чарджебеков
  getChargebackAll(): Promise<any> {
    const GetChargebackAll = new Request();
    GetChargebackAll.CorrelationId = 'GetChargebackAll_' + ((Math.random() * (999)).toString());
    GetChargebackAll.Payload.Type = 'AdminArea.ChargeBacks.GetAll';
    GetChargebackAll.Payload.Payload = {};
    this.ws.sendMessage(GetChargebackAll, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetChargebackAll.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.List);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  addChargeback(ChargeBacks: Chargeback[]) {
    const AddChargeback = new Request();
    AddChargeback.CorrelationId = 'AddChargeback_' + ((Math.random() * (999)).toString());
    AddChargeback.Payload.Type = 'AdminArea.ChargeBacks.AddList';
    AddChargeback.Payload.Payload = {ChargeBacks};
    this.ws.sendMessage(AddChargeback, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddChargeback.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Support

  // Получить все тикеты
  getAllTickets(): Promise<Ticket[]> {
    return new Promise<Ticket[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.GetAll', {}).then(result => {
        result.Tickets.forEach(item => {
          item.Created = new Date(item.Created).toLocaleString();
          item.Updated = item.Updated ? new Date(item.Updated).toLocaleString() : null;
          item.AdditionalData = item.AdditionalData ? JSON.stringify(item.AdditionalData, null, 2) : null;
        });
        resolve(result.Tickets);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить сообщения по тикету
  getTicketMessages(TicketId: number): Promise<TicketMessage[]> {
    return new Promise<TicketMessage[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.GetAll', {TicketId}, true).then(result => {
        resolve(result.TicketMessages);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отметить прочитанными все сообщения по тикету
  readAllTicketMessages(TicketId: number): Promise<TicketMessage[]> {
    return new Promise<TicketMessage[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.ReadAll', {
        TicketId,
        From: 'Support'
      }, true).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отметить прочитанными сообщение по тикету
  readTicketMessages(TicketMessageId: number): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.Read', {
        TicketMessageId,
        From: 'Support'
      }, true).then(result => {
        resolve(result.TicketMessage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новый текет
  createTicket(MercId: number, Website: string, Reason: string, Type ?: string, AdditionalData ?: object): Promise<Ticket> {
    return new Promise<Ticket>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.New', {
        MercId,
        Website,
        Reason,
        Type,
        AdditionalData
      }).then(result => {
        resolve(result.Ticket);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новое сообщение по тикету
  createTicketMessage(TicketId: number, AuthId: number, Text: string): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.Answer', {
        TicketId,
        Text
      }).then(result => {
        resolve(result.TicketMessage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить сообщение по тикету
  deleteTicketMessage(TicketMessageId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketMessagesDelete, {TicketMessageId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Прикрепить файл к тикету
  ticketsAnswerAttachFiles(TicketId: number, Text: string, Files: File[]): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command(Command.TicketsAnswerAttachFiles, {
        TicketId,
        Text,
        Files
      })
        .then(result => resolve(result.TicketMessage))
        .catch(error => reject(error));
    });
  }

  // Создать новый тикет
  ticketNew(ticket): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsNew, ticket)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Взять тикет в работу
  ticketSetInProcess(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetInProcess, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Вернуть тикет в бэклог
  ticketSetWait(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetWait, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Завершить тикет
  ticketSetCompleted(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetCompleted, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Отменить тикет
  ticketSetCanceled(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetCanceled, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Delivery
  getSms(StartDate: string, EndDate: string, Phone ?: string): Promise<SMS[]> {
    return new Promise<SMS[]>((resolve, reject) => {
      this.ws.Command(Command.DeliverySmsGet, {StartDate, EndDate, Phone})
        .then(result => resolve(result.SmsMessages))
        .catch(error => reject(error));
    });

  }

  // endregion

  // region FileAccessServer

  registerUploadFile(FileName): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.FileAccessServerRegister, {FileName})
        .then(result => resolve(result.FileId))
        .catch(error => reject(error));
    });
  }

  sendFile(FileId, AttachFiles): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      const files = AttachFiles;
      const formData = new FormData();
      for (const file of files) {
        formData.append('file', file);
      }
      const sub = this.http.post('/files/' + FileId, formData).subscribe({
        next: data => {
          resolve(data);
          sub.unsubscribe();
        },
        error: error => reject(error)
      });
    });
  }

  getFile = GetUrl => {
    const link = document.createElement('a');
    link.href = GetUrl;
    link.target = '_blank';
    link.click();
  };

  // endregion
}
