import {Injectable} from '@angular/core';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';
import * as process from 'process';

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

  constructor(private adapterInfo: AdapterInfoService) {
  }

  // Получить список типов комиссий
  getFeeType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetFeeType', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

  // Получить список типов операций
  getOperationType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetOperType', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

  // Получить список типов каналов
  getChannelType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetChannelType', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

  // Получить список шлюзов
  getGateType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetGateType', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

  // Получить список платежных систем
  getPaymentSystemType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetPaymentSystemType', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

  // Получить список процессоров
  getProcessors(): Promise<Processor[]> {
    return new Promise<Processor[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetRateProcessor', {}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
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
  getSettingCommission(UserSettingId): Promise<Rate[]> {
    return new Promise<Rate[]>((resolve, reject) => {
      this.adapterInfo.sendCommand('RateFactory', 'RateFactory.GetUserRateConfigure', {UserSettingId: UserSettingId}).then(result => {
        resolve(result.Result.Items);
      }).catch(Error => {
        reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
      });
    });
  }

}
