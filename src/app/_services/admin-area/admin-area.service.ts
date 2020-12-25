import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';

export interface SendCommandPayload {
  SessionFields: [{
    Name: string,
    Value: string
  }],
  CreateNewSession: boolean,
  Level: string,
  CommandName: string,
  CommandBody: string,
  AdapterName: string,
  AdapterType: string,
}

export interface Merchant {
  MercId: number,
  Company: string,
  CompanyEng: string,
  AgreementNumber: string,
  AgreementDate: string,
  INN: string,
  OKPP: string,
  OGRN: string,
  License: string,
  DirectorName: string,
  DirectorSurname: string,
  Phone: string,
  Email: string,
  Blocked: boolean,
  Enabled: true
  Name: string,
  AdditionalInfo: object
}

export interface User {
  AuthId: number,
  MercId: number
  Blocked: boolean,
  EcomAllowed: boolean,
  HybridAllowed: boolean,
  AdditionalData: object
}

export interface Operator {
  AuthId: number,
  MercId: number,
  Name: string,
  Surname: string,
  Blocked: boolean,
  AdditionalData: object
}

export interface Terminal {
  TerminalId: number,
  Gate: string,
  Currency: string,
  Settings: object
}

@Injectable({
  providedIn: 'root'
})

export class AdminAreaService {

  public SYSTEM_MERCHANTS_DATA: Merchant[] = [];
  public SYSTEM_USERS_DATA: User[] = [];
  public SYSTEM_OPERATORS_DATA: Operator[] = [];
  public SYSTEM_TERMINALS_DATA: Terminal[] = [];

  public MerchantName: string;
  public MerchantDetail: Merchant;
  public MerchantUsers = new Array<User>();
  public MerchantOperators = new Array<Operator>();

  constructor(private ws: WebSocketService, public app: AppService, private adapterInfo: AdapterInfoService) {
  }

  // region Merchants

  // Получить список мерчантов
  getMerchants(): Promise<Merchant[]> {
    return new Promise<Merchant[]>((resolve, reject) => {
      const GetMerchants = new Request();
      GetMerchants.CorrelationId = 'GetMerchants_' + ((Math.random() * (999)).toString());
      GetMerchants.Payload.Type = 'AdminArea.GetMerchants';
      GetMerchants.Payload.Payload = {};
      this.ws.sendMessage(GetMerchants, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetMerchants.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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
  createMerchant(): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      const CreateMerchant = new Request();
      CreateMerchant.CorrelationId = 'CreateMerchant_' + ((Math.random() * (999)).toString());
      CreateMerchant.Payload.Type = 'AdminArea.CreateMerchant';
      CreateMerchant.Payload.Payload = {};
      this.ws.sendMessage(CreateMerchant, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === CreateMerchant.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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
  updateMerchant(MercId: number): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      const UpdateMerchant = new Request();
      UpdateMerchant.CorrelationId = 'UpdateMerchant_' + ((Math.random() * (999)).toString());
      UpdateMerchant.Payload.Type = 'AdminArea.UpdateMerchant';
      UpdateMerchant.Payload.Payload = {};
      this.ws.sendMessage(UpdateMerchant, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpdateMerchant.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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
    return new Promise<Merchant>((resolve, reject) => {
      const BlockedMerchant = new Request();
      BlockedMerchant.CorrelationId = 'BlockedMerchant_' + ((Math.random() * (999)).toString());
      BlockedMerchant.Payload.Type = 'AdminArea.BlockedMerchant';
      BlockedMerchant.Payload.Payload = {};
      this.ws.sendMessage(BlockedMerchant, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === BlockedMerchant.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // endregion

  // region Users

  // Получить список пользователей API
  getUsers(): Promise<User[]> {
    return new Promise<User[]>((resolve, reject) => {
      const GetUsers = new Request();
      GetUsers.CorrelationId = 'GetUsers_' + ((Math.random() * (999)).toString());
      GetUsers.Payload.Type = 'AdminArea.GetUsers';
      GetUsers.Payload.Payload = {};
      this.ws.sendMessage(GetUsers, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetUsers.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Создать нового пользователя API
  createUser(): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      const CreateUser = new Request();
      CreateUser.CorrelationId = 'CreateUser_' + ((Math.random() * (999)).toString());
      CreateUser.Payload.Type = 'AdminArea.CreateUser';
      CreateUser.Payload.Payload = {};
      this.ws.sendMessage(CreateUser, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === CreateUser.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Обновить существующего пользователя API
  updateUser(MercId: number): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      const UpdateUser = new Request();
      UpdateUser.CorrelationId = 'UpdateUser_' + ((Math.random() * (999)).toString());
      UpdateUser.Payload.Type = 'AdminArea.UpdateUser';
      UpdateUser.Payload.Payload = {};
      this.ws.sendMessage(UpdateUser, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpdateUser.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Установить признак блокировки пользователя API
  blockedUser(MercId: number): Promise<User> {
    return new Promise<User>((resolve, reject) => {
      const BlockedUser = new Request();
      BlockedUser.CorrelationId = 'BlockedUser_' + ((Math.random() * (999)).toString());
      BlockedUser.Payload.Type = 'AdminArea.BlockedUser';
      BlockedUser.Payload.Payload = {};
      this.ws.sendMessage(BlockedUser, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === BlockedUser.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // endregion

  // region Operators

  // Получить список пользователей личного кабинета
  getOperators(): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      const GetOperators = new Request();
      GetOperators.CorrelationId = 'GetOperators_' + ((Math.random() * (999)).toString());
      GetOperators.Payload.Type = 'AdminArea.GetOperators';
      GetOperators.Payload.Payload = {};
      this.ws.sendMessage(GetOperators, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetOperators.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Создать нового пользователя личного кабинета
  createOperator(): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      const CreateOperator = new Request();
      CreateOperator.CorrelationId = 'CreateOperator_' + ((Math.random() * (999)).toString());
      CreateOperator.Payload.Type = 'AdminArea.CreateOperator';
      CreateOperator.Payload.Payload = {};
      this.ws.sendMessage(CreateOperator, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === CreateOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Обновить существующего пользователя личного кабинета
  updateOperator(MercId: number): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      const UpdateOperator = new Request();
      UpdateOperator.CorrelationId = 'UpdateOperator_' + ((Math.random() * (999)).toString());
      UpdateOperator.Payload.Type = 'AdminArea.UpdateOperator';
      UpdateOperator.Payload.Payload = {};
      this.ws.sendMessage(UpdateOperator, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === UpdateOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // Установить признак блокировки пользователя личного кабинета
  blockedOperator(MercId: number): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      const BlockedOperator = new Request();
      BlockedOperator.CorrelationId = 'BlockedOperator_' + ((Math.random() * (999)).toString());
      BlockedOperator.Payload.Type = 'AdminArea.BlockedOperator';
      BlockedOperator.Payload.Payload = {};
      this.ws.sendMessage(BlockedOperator, true);
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === BlockedOperator.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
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

  // endregion
}
