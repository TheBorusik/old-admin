import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';


export interface AdapterHealth {
  Name: string;
  Type: string;
  State: string;
  StartTime?: string;
  LastStateUpdateTime: string;
  DownTime?: string
}

export interface AggregateEvents {
  ExchangeType: string;
  ServiceType: string;
  ServiceName: string;
  Count: number;
}

export interface NotHandledEvent {
  CorrelationId: string;
  ServiceType: string;
  ServiceName: string;
  TimeStamp: string;
  RoutingKey: string;
  ExchangeType: string;
  Exception: {
    Code: string,
    TimeStamp: string,
    Message: string,
    Properties: object,
    Sid: string,
    StackTrace: string,
    CallTrace: string,
    AdapterName: string,
    HandlerName: string,
    ExceptionType: object, // InternalExceptionDTO
  }; // ExceptionDTO
  Payload: object;
  Headers: object;
}

@Injectable({
  providedIn: 'root'
})
export class ObserverService {
  public SYSTEM_SERVICES_DATA: AdapterHealth[] = [];

  public SYSTEM_ERRORS_COMMAND_DATA: AggregateEvents[] = [];
  public SYSTEM_ERRORS_EVENT_DATA: AggregateEvents[] = [];
  public SYSTEM_ERRORS_RESULT_DATA: AggregateEvents[] = [];
  public SYSTEM_ERRORS_NOT_HANDLED_DATA: NotHandledEvent[] = [];

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  // region System
  // region Services
  // Получить список адаптеров
  getSystemServices(): Promise<AdapterHealth[]> {
    const GetAdaptersHealth = new Request();
    GetAdaptersHealth.CorrelationId = 'GetAdaptersHealth_' + ((Math.random() * (999)).toString());
    GetAdaptersHealth.Payload.Type = 'Observer.GetAdaptersHealth';
    GetAdaptersHealth.Payload.Payload = {};
    console.log(GetAdaptersHealth);
    this.ws.sendMessage(GetAdaptersHealth, true);
    return new Promise<AdapterHealth[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAdaptersHealth.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.AdaptersHealth.sort((a, b) => {
                if (a.Name > b.Name) {
                  return -1;
                }
                if (a.Name < b.Name) {
                  return 1;
                }
              });
              Result.AdaptersHealth.forEach((item: AdapterHealth) => {
                if (item.StartTime) {
                  item.StartTime = new Date(item.StartTime).toLocaleString();
                }
                if (item.DownTime) {
                  item.DownTime = new Date(item.DownTime).toLocaleString();
                }
                if (item.LastStateUpdateTime) {
                  item.LastStateUpdateTime = new Date(item.LastStateUpdateTime).toLocaleString();
                }
              });
              resolve(Result.AdaptersHealth);
            } else {
              reject(JSON.stringify(result.Payload, null, 4));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // endregion

  // region Errors
  // Получить агрегированные данные по событиям
  getAggregateEvents(): Promise<AggregateEvents[]> {
    const GetAggregateNotHandledEvents = new Request();
    GetAggregateNotHandledEvents.CorrelationId = 'GetAggregateNotHandledEvents_' + ((Math.random() * (999)).toString());
    GetAggregateNotHandledEvents.Payload.Type = 'Observer.GetAggregateNotHandled';
    GetAggregateNotHandledEvents.Payload.Payload = {};
    console.log(GetAggregateNotHandledEvents);
    this.ws.sendMessage(GetAggregateNotHandledEvents, true);
    return new Promise<AggregateEvents[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetAggregateNotHandledEvents.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              resolve(Result.AggregateEvents);
            } else {
              reject(JSON.stringify(result.Payload, null, 4));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Получить события по фильтру
  getNotHandledEvents(ExchangeType: string, ServiceType: string, ServiceName: string, TimeStamp?: string, Count?: number): Promise<NotHandledEvent[]> {
    const GetNotHandledEvents = new Request();
    GetNotHandledEvents.CorrelationId = 'GetNotHandledEvents_' + ((Math.random() * (999)).toString());
    GetNotHandledEvents.Payload.Type = 'Observer.GetNotHandled';
    GetNotHandledEvents.Payload.Payload = {
      ExchangeType, ServiceType, ServiceName, TimeStamp, Count
    };
    console.log(GetNotHandledEvents);
    this.ws.sendMessage(GetNotHandledEvents, true);
    return new Promise<NotHandledEvent[]>((resolve, reject) => {
      const sub = this.ws.message.subscribe(result => {
        if (result.CorrelationId === GetNotHandledEvents.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Events.forEach((item: NotHandledEvent) => {
                if (item.TimeStamp) {
                  item.TimeStamp = new Date(item.TimeStamp).toLocaleString();
                }
              });
              resolve(Result.Events);
            } else {
              reject(JSON.stringify(result.Payload, null, 4));
            }
          } else {
            reject(JSON.stringify(result.Payload, null, 4));
          }
          sub.unsubscribe();
        }
      });
    });
  }

  // Удалить событие из списка
  //
  //     [SalExternalMethod("Observer.DeleteNotHandled")]
  //     public class DeleteNotHandledCommand : IHaveResult<DeleteNotHandledEventsCommandResult>
  //     {
  //         [NotEmptyArray] public string[] CorrelationIds { get; set; }
  //     }
  //
  //     public class DeleteNotHandledEventsCommandResult : ICommandResult
  //     {
  //         public long Count { get; set; }
  //     }

  // endregion
  // endregion
}
