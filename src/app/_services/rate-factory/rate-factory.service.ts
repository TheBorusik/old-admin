import {Injectable} from '@angular/core';
import {AdapterInfo, AdapterInfoService} from '../adapter-info/adapter-info.service';
import * as process from 'process';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

export interface Type {
  Id: number,
  Name: string,
  Description: string
}

export interface Processor {
  Id: number,
  Name: string,
  Module: string,
  Scheme: any
}

export interface Rate {
  ParentId: number;
  RateId: number;
  UserSettingId: number;
  FeeName: string;
  DateBegin: string;
  DateEnd: string;
  Processor: string;
  Context: string;
}

@Injectable({
  providedIn: 'root'
})
export class RateFactoryService {
  public RATE_FACTORY_PROCESSORS_DATA: process[] = [];
  public RATE_FACTORY_FEE_TYPE_DATA: Type[] = [];
  public RATE_FACTORY_CHANNEL_TYPE_DATA: Type[] = [];
  public RATE_FACTORY_GATE_TYPE_DATA: Type[] = [];
  public RATE_FACTORY_OPERATION_TYPE_DATA: Type[] = [];
  public RATE_FACTORY_PAYMENT_SYSTEM_TYPE_DATA: Type[] = [];
  public RATE_FACTORY_SETTING_RATE_DATA: Rate[] = [];

  constructor(private adapterInfo: AdapterInfoService, private ws: WebSocketService) {
  }

  // Получить список типов комиссий
  getFeeType(): Promise<Type[]> {
    const GetFeeType = new Request();
    GetFeeType.Payload.Payload = {};
    GetFeeType.CorrelationId = 'GetFeeType_' + ((Math.random() * (999)).toString());
    GetFeeType.Payload.Type = 'RateFactory.GetFeeType';
    this.ws.sendMessage(GetFeeType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetFeeType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Type[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetFeeType', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Получить список типов операций
  getOperationType(): Promise<Type[]> {
    const GetOperType = new Request();
    GetOperType.Payload.Payload = {};
    GetOperType.CorrelationId = 'GetOperType_' + ((Math.random() * (999)).toString());
    GetOperType.Payload.Type = 'RateFactory.GetOperType';
    this.ws.sendMessage(GetOperType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetOperType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Type[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetOperType', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Получить список типов каналов
  getChannelType(): Promise<Type[]> {
    const GetChannelType = new Request();
    GetChannelType.Payload.Payload = {};
    GetChannelType.CorrelationId = 'GetChannelType_' + ((Math.random() * (999)).toString());
    GetChannelType.Payload.Type = 'RateFactory.GetChannelType';
    this.ws.sendMessage(GetChannelType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetChannelType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Type[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetChannelType', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Получить список шлюзов
  getGateType(): Promise<Type[]> {
    const GetGateType = new Request();
    GetGateType.Payload.Payload = {};
    GetGateType.CorrelationId = 'GetGateType_' + ((Math.random() * (999)).toString());
    GetGateType.Payload.Type = 'RateFactory.GetGateType';
    this.ws.sendMessage(GetGateType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetGateType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Type[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetGateType', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Получить список платежных систем
  getPaymentSystemType(): Promise<Type[]> {
    const GetPaymentSystemType = new Request();
    GetPaymentSystemType.Payload.Payload = {};
    GetPaymentSystemType.CorrelationId = 'GetPaymentSystemType_' + ((Math.random() * (999)).toString());
    GetPaymentSystemType.Payload.Type = 'RateFactory.GetPaymentSystemType';
    this.ws.sendMessage(GetPaymentSystemType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPaymentSystemType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Type[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetPaymentSystemType', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
  }

  // Получить список процессоров
  getProcessors(): Promise<Processor[]> {
    const GetRateProcessor = new Request();
    GetRateProcessor.Payload.Payload = {};
    GetRateProcessor.CorrelationId = 'GetRateProcessor_' + ((Math.random() * (999)).toString());
    GetRateProcessor.Payload.Type = 'Reference.GetRateProcessor';
    this.ws.sendMessage(GetRateProcessor, true);
    return new Promise<Processor[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetRateProcessor.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Items);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
            }
          } else {
            reject(null);
          }
          sub.unsubscribe();
        }
      });
    });
    // return new Promise<Processor[]>((resolve, reject) => {
    //   this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetRateProcessor', {}).then(result => {
    //     resolve(result.Result.Items);
    //   }).catch(Error => {
    //     reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
    //   });
    // });
    //         "Scheme": {
    //           "Rate": {
    //             "required": true,
    //             "type": "number",
    //             "description": "?????????? ??????"
    //           },
    //           "FixRate": {
    //             "required": false,
    //             "type": "number",
    //             "description": "????????????? ??????"
    //           },
    //           "MinSum": {
    //             "required": false,
    //             "type": "amount_rub",
    //             "description": "????????, ??????????? ?????"
    //           },
    //           "MaxSum": {
    //             "required": false,
    //             "type": "amount_rub",
    //             "description": "????????, ???????????? ?????"
    //           },
    //           "FixSum": {
    //             "required": false,
    //             "type": "amount_rub",
    //             "description": "????????, ????????????? ?????"
    //           }
    //         }
  }

  // Получить список комиссий пользователя
  // getSettingCommission(UserSettingId): Promise<Rate[]> {
  //   return new Promise<Rate[]>((resolve, reject) => {
  //     this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetUserRateConfigure', {UserSettingId: UserSettingId}).then(result => {
  //       resolve(result.Result.Items);
  //     }).catch(Error => {
  //       reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
  //     });
  //   });
  // }

}
