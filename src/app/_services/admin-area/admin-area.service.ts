import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';

export interface SendCommandPayload {
  SessionFields: [{
    Name: string;
    Value: string;
  }],
  CreateNewSession: boolean;
  Level: string;
  CommandName: string;
  CommandBody: string;
  AdapterName: string;
  AdapterType: string;
}

export interface Merchant {
  MercId: number;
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

export interface User {
  Name: string;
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
  Enabled: boolean;
  AdditionalData: string;
  Created: string;
  Updated: string;
}

export interface Terminal {
  TerminalId: number;
  Name: string;
  Created: string;
  Updated: string;
  Gate: string;
  Currency: string;
  Settings: string;
  Enabled: boolean;
}

export interface UserSetting {
  SettingId: number;
  Name: string;
  AuthId: number;
  TerminalId: number;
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

@Injectable({
  providedIn: 'root'
})

export class AdminAreaService {

  public SYSTEM_MERCHANTS_DATA: Merchant[] = [];
  public SYSTEM_USERS_DATA: User[] = [];
  public SYSTEM_OPERATORS_DATA: Operator[] = [];
  public SYSTEM_TERMINALS_DATA: Terminal[] = [];

  public MerchantDetail: Merchant;
  public UserDetail: User;
  public SettingDetail: UserSetting;
  public MerchantUsers = new Array<User>();
  public MerchantOperators = new Array<Operator>();
  public UserSettings = new Array<UserSetting>();

  constructor(private ws: WebSocketService, public app: AppService, private adapterInfo: AdapterInfoService) {
  }

  // region Merchants

  // Создание дерева мерчантов
  getMerchantTree () {
    const MerchantTree = [];
    this.getMerchants().then(merchants => {
      let count = merchants.length;
      merchants.forEach(merchant => {
        const Merchant = {
          MercId: merchant.MercId,
          Name: merchant.Name,
          Children: [
            {
              Name: 'Auth',
              Children: []
            },
            {
              Name: 'Operators',
              Children: []
            }
          ]
        }
        this.getMerchantUsers(merchant.MercId).then(users => {
          users.forEach(user => {
            const User = {
              AuthId: user.AuthId,
              Name: user.Name,
              Children: []
            }
            Merchant.Children[0].Children.push(User);
          });
          this.getMerchantOperators(merchant.MercId).then(operators => {
            operators.forEach(operator => {
              const Operator = {
                AuthId: operator.AuthId,
                Name: operator.Name,
                Children: []
              }
              Merchant.Children[1].Children.push(Operator);
            });
            MerchantTree.push(Merchant);
            console.log(count);
            console.log(Merchant);
            count--;
            if(count <= 0) {
              console.log(MerchantTree);
            }
          });
        });
      });
    });
  }

  // Получить список мерчантов
  getMerchants(): Promise<Merchant[]> {
    const GetAllMerchants = new Request();
    GetAllMerchants.CorrelationId = 'GetAllMerchants_' + ((Math.random() * (999)).toString());
    GetAllMerchants.Payload.Type = 'Merchants.GetAll';
    GetAllMerchants.Payload.Payload = {};
    this.ws.sendMessage(GetAllMerchants, true);
    return new Promise<Merchant[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAllMerchants.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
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
  getMerchantUsers(MercId: number): Promise<User[]> {
    const GetMerchantAuths = new Request();
    GetMerchantAuths.CorrelationId = 'GetMerchantAuths_' + ((Math.random() * (999)).toString());
    GetMerchantAuths.Payload.Type = 'Auths.GetMerchantAuths';
    GetMerchantAuths.Payload.Payload = {MercId};
    this.ws.sendMessage(GetMerchantAuths, true);
    return new Promise<User[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetMerchantAuths.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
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
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetMerchantOperators.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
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
  createMerchant(Merchant: Merchant): Promise<Merchant> {
    const AddMerchants = new Request();
    AddMerchants.CorrelationId = 'AddMerchants_' + ((Math.random() * (999)).toString());
    AddMerchants.Payload.Type = 'Merchants.Add';
    AddMerchants.Payload.Payload = {Merchant};
    this.ws.sendMessage(AddMerchants, true);
    return new Promise<Merchant>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === AddMerchants.CorrelationId) {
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
      const sub = this.ws.message.subscribe(result => {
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
  blockedMerchant(MercId: number): Promise<Merchant> {
    const MerchantChangeActivity = new Request();
    MerchantChangeActivity.CorrelationId = 'MerchantChangeActivity_' + ((Math.random() * (999)).toString());
    MerchantChangeActivity.Payload.Type = 'Merchants.ChangeActivity';
    MerchantChangeActivity.Payload.Payload = {MercId};
    this.ws.sendMessage(MerchantChangeActivity, true);
    return new Promise<Merchant>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === MerchantChangeActivity.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Result);
            } else {
              reject(Error.Code);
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
  getUsers(): Promise<User[]> {
    return new Promise<User[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Auths.GetAll', {}).then(result => {
        resolve(result.Result.Auths);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Создать нового пользователя API
  createUser(User: User): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Auths.Add', User).then(result => {
        resolve(result.Result.Auth);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Обновить существующего пользователя API
  updateUser(User: User): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Auths.Update', {Auth: User, CreateHistory: true}).then(result => {
        resolve(result.Result.Auth);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Установить признак блокировки пользователя API
  blockedUser(AuthId: number): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Auths.ChangeActivity', {AuthId}).then(result => {
        resolve(result.Result);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // endregion

  // region Settings

  // Получить список настроек
  getAllSettings(): Promise<UserSetting[]> {
    return new Promise<UserSetting[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.GetAll', {}).then(result => {
        resolve(result.Result.Auths);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Получить список настроек пользователя
  getUserSettings(AuthId: number): Promise<UserSetting[]> {
    return new Promise<UserSetting[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.GetAuthSetting', {AuthId}).then(result => {
        resolve(result.Result.Settings);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новую настройку
  createSetting(UserSetting: UserSetting): Promise<UserSetting> {
    return new Promise<UserSetting>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.Add', UserSetting).then(result => {
        resolve(result.Result.Setting);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить существующую настройку
  updateSetting(UserSetting: UserSetting): Promise<UserSetting> {
    return new Promise<UserSetting>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.Update', {
        Setting: UserSetting,
        CreateHistory: true
      }).then(result => {
        resolve(result.Result.Setting);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить признак блокировки настройки
  blockedSetting(SettingId: number): Promise<UserSetting> {
    return new Promise<UserSetting>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.ChangeActivity', {SettingId}).then(result => {
        resolve(result.Result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Operators

  // Получить список пользователей личного кабинета
  getOperators(): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.GetAll', {}).then(result => {
        resolve(result.Result.Operators);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать нового пользователя личного кабинета
  createOperator(Operator: Operator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.Add', Operator).then(result => {
        resolve(result.Result.Operator);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить существующего пользователя личного кабинета
  updateOperator(Operator: Operator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.Update', {
        Operator: Operator,
        CreateHistory: true
      }).then(result => {
        resolve(result.Result.Operator);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить признак блокировки пользователя личного кабинета
  blockedOperator(AuthId: number): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.ChangeActivity', {AuthId}).then(result => {
        resolve(result.Result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Terminals

  // Получить список терминалов
  getTerminals(): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.GetAll', {}).then(result => {
        resolve(result.Result.Terminals);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новый терминал
  createTerminal(Terminal: Terminal): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.Add', Terminal).then(result => {
        resolve(result.Result.Terminal);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить существующий терминал
  updateTerminal(Terminal: Terminal): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.Update', {
        Terminal: Terminal,
        CreateHistory: true
      }).then(result => {
        resolve(result.Result.Terminal);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить признак блокировки терминала
  blockedTerminal(TerminalId: number): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Terminals.ChangeActivity', {TerminalId}).then(result => {
        resolve(result.Result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region tests

  // endregion
}
