import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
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

  // Получить список мерчантов
  getMerchants(): Promise<Merchant[]> {
    return new Promise<Merchant[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Merchants.GetAll', {}).then(result => {
        resolve(result.Result.Merchants);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Получить список пользователей мерчанта
  getMerchantUsers(MercId: number): Promise<User[]> {
    return new Promise<User[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Auths.GetMerchantAuths', {MercId}).then(result => {
        resolve(result.Result.Auths);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Получить список операторов мерчанта
  getMerchantOperators(MercId: number): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Operators.GetMerchantOperators', {MercId}).then(result => {
        resolve(result.Result.Operators);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Создать нового мерчанта
  createMerchant(Merchant: Merchant): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Merchants.Add', Merchant).then(result => {
        resolve(result.Result.Merchant);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Обновить существующего мерчанта
  updateMerchant(Merchant: Merchant): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Merchants.Update', {
        Merchant: Merchant,
        CreateHistory: true
      }).then(result => {
        resolve(result.Result.Merchant);
      }).catch(error => {
        reject(error.Error.Message);
      });
    });
  }

  // Установить признак блокировки мерчанта
  blockedMerchant(MercId: number): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Merchants.ChangeActivity', {MercId}).then(result => {
        resolve(result.Result);
      }).catch(error => {
        reject(error.Error.Message);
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
      this.adapterInfo.sendCommand('Merchants.Configuration', 'Settings.GetAuthSettings', {AuthId}).then(result => {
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
