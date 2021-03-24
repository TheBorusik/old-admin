import {Injectable} from '@angular/core';
import {AdapterInfoService} from '../adapter-info/adapter-info.service';
import * as process from 'process';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

export interface Type {
  Id: number,
  Name: string,
  Description: string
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

@Injectable({
  providedIn: 'root'
})
export class ReferencesService {
  public PROCESSORS_DATA: process[] = [];
  public FEE_TYPE_DATA: Type[] = [];
  public CHANNEL_TYPE_DATA: Type[] = [];
  public GATE_TYPE_DATA: Type[] = [];
  public OPERATION_TYPE_DATA: Type[] = [];
  public PAYMENT_SYSTEM_TYPE_DATA: Type[] = [];

  constructor(private adapterInfo: AdapterInfoService, private ws: WebSocketService) {
  }

  // Получить список типов комиссий
  getFeeType(): Promise<Type[]> {
    const GetFeeType = new Request();
    GetFeeType.Payload.Payload = {};
    GetFeeType.CorrelationId = 'GetFeeType_' + ((Math.random() * (999)).toString());
    GetFeeType.Payload.Type = 'References.FeeTypes.GetAll';
    this.ws.sendMessage(GetFeeType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetFeeType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список типов операций
  getOperationType(): Promise<Type[]> {
    const GetOperType = new Request();
    GetOperType.Payload.Payload = {};
    GetOperType.CorrelationId = 'GetOperType_' + ((Math.random() * (999)).toString());
    GetOperType.Payload.Type = 'References.OperTypes.GetAll';
    this.ws.sendMessage(GetOperType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetOperType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список типов каналов
  getChannelType(): Promise<Type[]> {
    const GetChannelType = new Request();
    GetChannelType.Payload.Payload = {};
    GetChannelType.CorrelationId = 'GetChannelType_' + ((Math.random() * (999)).toString());
    GetChannelType.Payload.Type = 'References.ChannelTypes.GetAll';
    this.ws.sendMessage(GetChannelType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetChannelType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список шлюзов
  getGateType(): Promise<Type[]> {
    const GetGateType = new Request();
    GetGateType.Payload.Payload = {};
    GetGateType.CorrelationId = 'GetGateType_' + ((Math.random() * (999)).toString());
    GetGateType.Payload.Type = 'References.GateTypes.GetAll';
    this.ws.sendMessage(GetGateType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetGateType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список платежных систем
  getPaymentSystemType(): Promise<Type[]> {
    const GetPaymentSystemType = new Request();
    GetPaymentSystemType.Payload.Payload = {};
    GetPaymentSystemType.CorrelationId = 'GetPaymentSystemType_' + ((Math.random() * (999)).toString());
    GetPaymentSystemType.Payload.Type = 'References.PaymentSystemTypes.GetAll';
    this.ws.sendMessage(GetPaymentSystemType, true);
    return new Promise<Type[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetPaymentSystemType.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список процессоров
  getProcessors(): Promise<Processor[]> {
    const GetRateProcessor = new Request();
    GetRateProcessor.Payload.Payload = {};
    GetRateProcessor.CorrelationId = 'GetRateProcessor_' + ((Math.random() * (999)).toString());
    GetRateProcessor.Payload.Type = 'References.RateProcessorTypes.GetAll';
    this.ws.sendMessage(GetRateProcessor, true);
    return new Promise<Processor[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetRateProcessor.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

  // Получить список доступных валют
  getCurrencies(): Promise<Currency[]> {
    const GetCurrencies = new Request();
    GetCurrencies.Payload.Payload = {};
    GetCurrencies.CorrelationId = 'GetCurrencies_' + ((Math.random() * (999)).toString());
    GetCurrencies.Payload.Type = 'References.CurrencyTypes.GetAvailable';
    this.ws.sendMessage(GetCurrencies, true);
    return new Promise<Currency[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetCurrencies.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.Views);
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
  }

}
