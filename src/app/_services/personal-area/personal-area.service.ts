import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';

@Injectable({
  providedIn: 'root'
})
export class PersonalAreaService {

  constructor(private ws: WebSocketService) {
  }

  getDebitCurrentActivities(OrderId?: number, DateFrom?: string, DateTo?: string): Promise<Object> {
    const DebitCurrentActivities = new Request();
    DebitCurrentActivities.CorrelationId = 'DebitGetCurrentActivities_' + ((Math.random() * (999)).toString());
    DebitCurrentActivities.Payload.Type = 'PersonalArea.DebitGetCurrentActivities';
    DebitCurrentActivities.Payload.Payload = {
      Count: 3,
      OrderId,
      DateFrom,
      DateTo
    };
    this.ws.sendMessage(DebitCurrentActivities, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === DebitCurrentActivities.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Orders.forEach(item => {
                item.DateTime = new Date(item.DateTime).toLocaleString();
              });
              resolve(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }

  getDebitOrders(OrderId?: number, DateFrom?: string, DateTo?: string): Promise<Object> {
    const DebitOrders = new Request();
    DebitOrders.CorrelationId = 'DebitGetOrders_' + ((Math.random() * (999)).toString());
    DebitOrders.Payload.Type = 'PersonalArea.DebitGetOrders';
    DebitOrders.Payload.Payload = {
      Count: 3,
      OrderId,
      DateFrom,
      DateTo
    };
    this.ws.sendMessage(DebitOrders, true);
    return new Promise<Object>(resolve => {
      const sub = this.ws.messages.subscribe(result => {
        if (result.CorrelationId === DebitOrders.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode}} = result;
            if (ResultCode === 'Success') {
              Result.Orders.forEach(item => {
                item.DateTime = new Date(item.DateTime).toLocaleString();
              });
              resolve(Result);
            }
          }
          sub.unsubscribe();
        }
      });
    });
  }
}
