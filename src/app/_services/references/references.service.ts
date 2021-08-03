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

  constructor(private app: AppService, private adapterInfo: AdapterInfoService, private admin: AdminAreaService, private ws: WebSocketService) {
  }

  // Получить список типов комиссий
  getFeeType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command('GetFeeTypes', Command.GetFeeTypes,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addRate(FeeName: string) {
    this.getGateType().then(gates => {
      const dialog = this.app.dialogue('FeeRate', 'show_chart',
        'Create Rate for ' + FeeName, null, null, {
          edit: false,
          width: '40%',
          maxHeight: '600px',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.GateTypes = gates;
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewRate = {
            FeeName: FeeName,
            DateBegin: new Date().toJSON(),
            Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
            Context: {
              Rate: Number(dialog.componentInstance.FeeRate.get('Rate').value),
              FixRate: Number(dialog.componentInstance.FeeRate.get('FixRate').value),
              FixSum: Number(dialog.componentInstance.FeeRate.get('FixSum').value),
              MaxSum: Number(dialog.componentInstance.FeeRate.get('MaxSum').value),
              MinSum: Number(dialog.componentInstance.FeeRate.get('MinSum').value)
            },
            Properties: {
              // MercId: null,
              Gate: dialog.componentInstance.FeeRate.get('GateType').value,
              // Operation: '',
              // PaymentSystem: '',
              // Channel: '',
              // Currency: ''
            }
          };
          this.admin.createFeeRate(NewRate).then(() => {
            // this.getRates(setting);
          }).catch(reject => {
            this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
          });
        }
      });
    });

  }

  // Получить список типов операций
  getOperationType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command('GetOperTypes', Command.GetOperTypes,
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
      this.ws.Command('GetChannelType', Command.GetChannelType,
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
      this.ws.Command('GetGateType', Command.GetGateType,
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
      this.ws.Command('UpdateGateTypes', Command.UpdateGateTypes, Gate).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список платежных систем
  getPaymentSystemType(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command('GetPaymentSystemType', Command.GetPaymentSystemType,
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
      this.ws.Command('GetRateProcessor', Command.GetRateProcessor,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных валют
  getCurrencies(): Promise<Currency[]> {
    return new Promise<Currency[]>((resolve, reject) => {
      this.ws.Command('GetCurrencies', Command.GetCurrencies,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных типов тикетов
  getTicketTypes(): Promise<Type[]> {
    return new Promise<Type[]>((resolve, reject) => {
      this.ws.Command('GetTicketTypes', Command.GetTicketTypes,
        {}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }
}
