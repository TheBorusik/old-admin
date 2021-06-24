import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {HttpClient} from '@angular/common/http';

enum Command {
  SettingsAddList = 'AdminArea.Settings.AddList'
}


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
  AdditionalData: string;
  Created: string;
  Updated: string;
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

// export interface AccountOLD {
//   Name: string;
//   InstitutionId: number;
//   AccountId: number;
//   AccountAccessId: number;
//   Acc: string;
//   Account: string;
//   AccountImg: string;
//   RestAmount: number;
//   ExecutiveAmount: number;
//   Status: string;
//   TypeAccount: string;
//   FundIso: string;
//   Enabled: boolean;
// }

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
  Account: string;
  OnlineEcomEnabled: boolean;
  OnlineP2PEnabled: boolean;
  OnlineDirectEnabled: boolean;
  AdditionalData: string;
  Enabled: boolean;
  Created: string;
  Updated: string;
}

export interface Rate {
  ParentId: number;
  RateId: number;
  UserSettingId: number;
  FeeName: string;
  DateBegin: string;
  DateEnd: string;
  Context: {
    Rate: string;
    FixRate: string;
    MinSum: string;
    MaxSum: string;
    FixSum: string;
  };
  Processor: string;
  Entity: 'Rate';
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
  AuthId: number;
  Created: string;
  Id: number;
  MercId: number;
  Reason: string;
  Status: string;
  Description: string;
  Updated: string;
  Website: string;
  UnreadedCount: number;
  TicketMessages?: TicketMessage[];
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
}

export interface File {
  DateTime: string;
  StoreId: string;
  FileName: string;
  FileType: string;
  Description: string;
  FileLink: string;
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

  // Создание дерева мерчантов
  getMerchantTree(): Promise<any> {
    const GetMerchantsTree = new Request();
    GetMerchantsTree.CorrelationId = 'GetMerchantsTree_' + ((Math.random() * (999)).toString());
    GetMerchantsTree.Payload.Type = 'Merchants.GetTree';
    GetMerchantsTree.Payload.Payload = {};
    this.ws.sendMessage(GetMerchantsTree, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetMerchantsTree.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              Result.Tree.sort((a, b) => {
                if (a.Id > b.Id) {
                  return 1;
                }
                if (a.Id < b.Id) {
                  return -1;
                }
              });
              resolve(Result.Tree);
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

    // return new Promise<any>(resolve => {
    //   const MerchantTree = [];
    //   this.getMerchants().then(merchants => {
    //     let count = merchants.length;
    //     // let userCount = 0;
    //     merchants.forEach(merchant => {
    //       merchant['Type'] = 'Merchant';
    //       merchant['Children'] = [
    //         {
    //           Name: 'Auth',
    //           Type: 'Folder',
    //           Children: []
    //         },
    //         {
    //           Name: 'Operators',
    //           Type: 'Folder',
    //           Children: []
    //         }
    //       ];
    //       this.getMerchantUsers(merchant.MercId).then(users => {
    //         let userCount = users.length;
    //         users.forEach(user => {
    //           this.getUserSettings(user.AuthId).then(settings => {
    //             user['Type'] = 'User';
    //             user['Children'] = [];
    //             settings.forEach(setting => {
    //               setting['Type'] = 'Setting';
    //               user['Children'].push(setting)
    //             });
    //             merchant['Children'][0].Children.push(user);
    //             userCount--;
    //           });
    //         });
    //         this.getMerchantOperators(merchant.MercId).then(operators => {
    //           operators.forEach(operator => {
    //             operator['Type'] = 'Operator';
    //             merchant['Children'][1].Children.push(operator);
    //           });
    //           let interval = setInterval(() => {
    //             // console.log('User - ', userCount);
    //             if(userCount <= 0) {
    //               clearInterval(interval);
    //               MerchantTree.push(merchant);
    //               count--;
    //             }
    //           }, 1000);
    //         });
    //       });
    //       let interval = setInterval(() => {
    //         // console.log(count);
    //         if(count <= 0) {
    //           clearInterval(interval);
    //           MerchantTree.sort((a, b) => {
    //             if (a.MercId > b.MercId) {
    //               return 1;
    //             }
    //             if (a.MercId < b.MercId) {
    //               return -1;
    //             }
    //           });
    //           resolve(MerchantTree);
    //         }
    //       }, 1000);
    //     });
    //   });
    //
    // });
  }

  // Получить список мерчантов
  getMerchants(): Promise<Merchant[]> {
    const GetAllMerchants = new Request();
    GetAllMerchants.CorrelationId = 'GetAllMerchants_' + ((Math.random() * (999)).toString());
    GetAllMerchants.Payload.Type = 'Merchants.GetAll';
    GetAllMerchants.Payload.Payload = {};
    this.ws.sendMessage(GetAllMerchants, true);
    return new Promise<Merchant[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAllMerchants.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Merchants.sort((a, b) => {
                if (a.MercId > b.MercId) {
                  return 1;
                }
                if (a.MercId < b.MercId) {
                  return -1;
                }
              });
              resolve(Result.Merchants);
            } else {
              reject(Result);
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список пользователей мерчанта
  getMerchantUsers(MercId: number): Promise<Auth[]> {
    const GetMerchantAuths = new Request();
    GetMerchantAuths.CorrelationId = 'GetMerchantAuths_' + ((Math.random() * (999)).toString());
    GetMerchantAuths.Payload.Type = 'Auths.GetMerchantAuths';
    GetMerchantAuths.Payload.Payload = {MercId};
    this.ws.sendMessage(GetMerchantAuths, true);
    return new Promise<Auth[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetMerchantAuths.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Auths.sort((a, b) => {
                if (a.AuthId > b.AuthId) {
                  return 1;
                }
                if (a.AuthId < b.AuthId) {
                  return -1;
                }
              });
              resolve(Result.Auths);
            } else {
              reject(Result);
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить список операторов мерчанта
  getMerchantOperators(MercId: number): Promise<Operator[]> {
    const GetMerchantOperators = new Request();
    GetMerchantOperators.CorrelationId = 'GetMerchantOperators_' + ((Math.random() * (999)).toString());
    GetMerchantOperators.Payload.Type = 'Operators.GetMerchantOperators';
    GetMerchantOperators.Payload.Payload = {MercId};
    this.ws.sendMessage(GetMerchantOperators, true);
    return new Promise<Operator[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetMerchantOperators.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Operators.sort((a, b) => {
                if (a.AuthId > b.AuthId) {
                  return 1;
                }
                if (a.AuthId < b.AuthId) {
                  return -1;
                }
              });
              resolve(Result.Operators);
            } else {
              reject(Result);
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Создать нового мерчанта
  createMerchant(Merchant: Merchant): Promise<any> {
    const AddMerchants = new Request();
    AddMerchants.CorrelationId = 'AddMerchants_' + ((Math.random() * (999)).toString());
    AddMerchants.Payload.Type = 'Merchants.Add';
    AddMerchants.Payload.Payload = Merchant;
    this.ws.sendMessage(AddMerchants, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddMerchants.CorrelationId) {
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

  // Обновить существующего мерчанта
  updateMerchant(Merchant: Merchant): Promise<Merchant> {
    const UpdateMerchants = new Request();
    UpdateMerchants.CorrelationId = 'UpdateMerchants_' + ((Math.random() * (999)).toString());
    UpdateMerchants.Payload.Type = 'Merchants.Update';
    UpdateMerchants.Payload.Payload = {
      Merchant: Merchant,
      CreateHistory: true
    };
    this.ws.sendMessage(UpdateMerchants, true);
    return new Promise<Merchant>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateMerchants.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Merchant);
            } else {
              reject(Result);
            }
          } else {
            reject(result);
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Установить признак блокировки мерчанта
  merchantChangeActivity(MercId: number): Promise<Merchant> {
    const MerchantChangeActivity = new Request();
    MerchantChangeActivity.CorrelationId = 'MerchantChangeActivity_' + ((Math.random() * (999)).toString());
    MerchantChangeActivity.Payload.Type = 'Merchants.ChangeActivity';
    MerchantChangeActivity.Payload.Payload = {MercId};
    this.ws.sendMessage(MerchantChangeActivity, true);
    return new Promise<Merchant>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === MerchantChangeActivity.CorrelationId) {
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

  // region Users

  // Получить список пользователей API
  getUsers(): Promise<Auth[]> {
    const GetAllAuths = new Request();
    GetAllAuths.CorrelationId = 'GetAllAuths_' + ((Math.random() * (999)).toString());
    GetAllAuths.Payload.Type = 'Auths.GetAll';
    GetAllAuths.Payload.Payload = {};
    this.ws.sendMessage(GetAllAuths, true);
    return new Promise<Auth[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAllAuths.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Auths);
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

  // Создать нового пользователя API
  addAuth(User: Auth): Promise<any> {
    const AddAuth = new Request();
    AddAuth.CorrelationId = 'AddAuth_' + ((Math.random() * (999)).toString());
    AddAuth.Payload.Type = 'Auths.Add';
    AddAuth.Payload.Payload = User;
    this.ws.sendMessage(AddAuth, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddAuth.CorrelationId) {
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

  // Обновить существующего пользователя API
  updateAuth(User: Auth): Promise<Auth> {
    const UpdateAuth = new Request();
    UpdateAuth.CorrelationId = 'UpdateAuth_' + ((Math.random() * (999)).toString());
    UpdateAuth.Payload.Type = 'Auths.Update';
    UpdateAuth.Payload.Payload = {Auth: User, CreateHistory: true};
    this.ws.sendMessage(UpdateAuth, true);
    return new Promise<Auth>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === UpdateAuth.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Auth);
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

  // Установить признак блокировки пользователя API
  authChangeActivity(AuthId: number): Promise<Auth> {
    const ChangeActivityAuth = new Request();
    ChangeActivityAuth.CorrelationId = 'ChangeActivityAuth_' + ((Math.random() * (999)).toString());
    ChangeActivityAuth.Payload.Type = 'Auths.ChangeActivity';
    ChangeActivityAuth.Payload.Payload = {AuthId};
    this.ws.sendMessage(ChangeActivityAuth, true);
    return new Promise<Auth>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === ChangeActivityAuth.CorrelationId) {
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

  // region Settings

  // Получить справочники для настроек
  getSettingRelatedData(MercId?: Number): Promise<any> {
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
  getUserSettings(AuthId: number): Promise<AuthSetting[]> {
    const GetAuthSetting = new Request();
    GetAuthSetting.CorrelationId = 'GetAuthSetting_' + ((Math.random() * (999)).toString());
    GetAuthSetting.Payload.Type = 'Settings.GetAuthSetting';
    GetAuthSetting.Payload.Payload = {AuthId};
    this.ws.sendMessage(GetAuthSetting, true);
    return new Promise<AuthSetting[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetAuthSetting.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              Result.Settings.sort((a, b) => {
                if (a.Id > b.Id) {
                  return 1;
                }
                if (a.Id < b.Id) {
                  return -1;
                }
              });
              resolve(Result.Settings);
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

  // Создать новую настройку
  createSetting(UserSetting): Promise<any> {
    const AddSetting = new Request();
    AddSetting.CorrelationId = 'AddSetting_' + ((Math.random() * (999)).toString());
    AddSetting.Payload.Type = 'Settings.Add';
    AddSetting.Payload.Payload = UserSetting;
    this.ws.sendMessage(AddSetting, true);
    return new Promise<any>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddSetting.CorrelationId) {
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

  createSettings = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.SendCommand(Command.SettingsAddList, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  )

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

  // Получить список комиссий
  getRates(SettingId: number): Promise<Rate[]> {
    const GetRates = new Request();
    GetRates.CorrelationId = 'GetRates_' + ((Math.random() * (999)).toString());
    GetRates.Payload.Type = 'Rates.GetBySetting';
    GetRates.Payload.Payload = {SettingId};
    this.ws.sendMessage(GetRates, true);
    return new Promise<Rate[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetRates.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Rates);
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

  // Создать новую комиссию
  createRate(Rate): Promise<Rate> {
    const AddRates = new Request();
    AddRates.CorrelationId = 'AddRates_' + ((Math.random() * (999)).toString());
    AddRates.Payload.Type = 'Rates.Add';
    AddRates.Payload.Payload = Rate;
    this.ws.sendMessage(AddRates, true);
    return new Promise<Rate>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddRates.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Rate);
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

  // Удалить новую комиссию
  deleteRate(RateId): Promise<string> {
    const DeleteRate = new Request();
    DeleteRate.CorrelationId = 'DeleteRate_' + ((Math.random() * (999)).toString());
    DeleteRate.Payload.Type = 'Rates.Delete';
    DeleteRate.Payload.Payload = {RateId};
    this.ws.sendMessage(DeleteRate, true);
    return new Promise<string>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === DeleteRate.CorrelationId) {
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

  // region Operators

  // // Получить список пользователей личного кабинета
  getSystemOperators(): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      this.ws.Command('GetSystemOperators', 'System.Operators.GetAll', {}).then(result => {
        resolve(result.SupportOperators);
      }).catch(error => {
        reject(error);
      });
    });
  }

  createSystemOperators(SystemOperator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command('AddSystemOperators', 'System.Operators.Add', SystemOperator).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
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
      this.ws.Command('GetAvailableForMerchant', 'Terminals.AvailableForMerchant', {MercId}).then(result => {
        resolve(result.Terminals);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных мерчанту терминалов
  getTerminalAccesses(MercId: number): Promise<Terminal[]> {
    const GetTerminalAccesses = new Request();
    GetTerminalAccesses.CorrelationId = 'GetTerminalAccesses_' + ((Math.random() * (999)).toString());
    GetTerminalAccesses.Payload.Type = 'TerminalAccesses.GetByMerchant';
    GetTerminalAccesses.Payload.Payload = {MercId};
    this.ws.sendMessage(GetTerminalAccesses, true);
    return new Promise<Terminal[]>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === GetTerminalAccesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.TerminalAccesses);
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

  // Получить список доступных мерчанту терминалов
  addTerminalAccesses(MercId: number, TerminalId: number, Name: string): Promise<Terminal> {
    const AddTerminalAccesses = new Request();
    AddTerminalAccesses.CorrelationId = 'AddTerminalAccesses_' + ((Math.random() * (999)).toString());
    AddTerminalAccesses.Payload.Type = 'TerminalAccesses.Add';
    AddTerminalAccesses.Payload.Payload = {MercId, TerminalId, Name};
    this.ws.sendMessage(AddTerminalAccesses, true);
    return new Promise<Terminal>((resolve, reject) => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === AddTerminalAccesses.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.TerminalAccess);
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
      this.ws.Command('GetAllTickets', 'AdminArea.Supports.Tickets.GetAll', {}).then(result => {
        result.Tickets.forEach(item => {
          item.Created = new Date(item.Created).toLocaleString();
          item.Updated = item.Updated ? new Date(item.Updated).toLocaleString() : null;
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
      this.ws.Command('GetAllTicketMessages', 'AdminArea.Supports.TicketMessages.GetAll', {TicketId}, true).then(result => {
        resolve(result.TicketMessages);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отметить прочитанными все сообщения по тикету
  readAllTicketMessages(TicketId: number): Promise<TicketMessage[]> {
    return new Promise<TicketMessage[]>((resolve, reject) => {
      this.ws.Command('ReadAllTicketMessages', 'AdminArea.Supports.TicketMessages.ReadAll', {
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
      this.ws.Command('ReadTicketMessages', 'AdminArea.Supports.TicketMessages.Read', {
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
  createTicket(Website, Reason): Promise<Ticket> {
    return new Promise<Ticket>((resolve, reject) => {
      this.ws.Command('CreateTicket', 'AdminArea.Supports.Tickets.New', {
        Website,
        Reason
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
      this.ws.Command('CreateTicketMessage', 'AdminArea.Supports.Tickets.Answer', {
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
      this.ws.Command('CreateTicketMessage', 'AdminArea.Supports.TicketMessages.Delete', {
        TicketMessageId
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Прикрепить файл к тикету
  attachTicketFiles(TicketId: number, Text: string, Files: [{ StoreId: string, FileName: string, FileType: string, Description: string }]): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command('AttachTicketFiles', 'AdminArea.Supports.Tickets.Answer.AttachFiles', {
        TicketId,
        Text,
        Files
      }).then(result => {
        resolve(result.TicketMessage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Other

  registerUploadFile(FileName): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('RegisterUploadFile', 'FileAccessServer.RegisterUploadFile', {FileName}).then(result => {
        resolve(result.FileId);
      }).catch(error => {
        reject(error);
      });
    });
  }

  sendFile(FileId, AttachFiles): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      const files: FileList = AttachFiles;
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('file', files[i]);
      }
      const sub = this.http.post('/files/' + FileId, formData).subscribe({
        next: data => {
          console.log(data);
          resolve(data);
          // this.SendResult = JSON.stringify(data, null, 2);
          // this.app.log('Warn', 'Send file result: ', this.SendResult);
          sub.unsubscribe();
        },
        error: error => {
          console.log(error);
          reject(error);
          // this.SendResult = error.message;
          // console.error('There was an error!', error);
        }
      });
    });

  }

  getFile(GetUrl) {
    const link = document.createElement('a');
    link.href = GetUrl;
    link.target = '_blank';
    link.click();
  }

  // endregion
}
