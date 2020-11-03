import {Injectable, OnDestroy} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {Subscription} from 'rxjs';
import {AppService} from '../app/app.service';

@Injectable({
  providedIn: 'root'
})
export class ErrorService implements OnDestroy {
  errorSubscribe: Subscription;

  constructor(private ws: WebSocketService, private app: AppService) {
  }

  init() {
    if (this.errorSubscribe) {
      this.errorSubscribe.unsubscribe();
    }
    const interval = setInterval(() => {
      if (this.ws.isConnected) {
        this.errorSubscribe = this.ws.message.subscribe({
          next: (data: any) => {
            if (data.Type === 'Error') {
              switch (data.Payload.Code) {
                case 'SessionAlreadyAnonymous': {
                  this.app.clearSession();
                  break;
                }
                case 'NotImplemented': {
                  this.app.log('Warn', 'Функция по запросу "' + data.CorrelationId + '" не реализована. Сессия закрыта');
                  this.app.clearSession();
                  break;
                }
                case 'InvalidRequest': {
                  this.app.log('Warn', data.Payload.Message);
                  // this.app.clearSession();
                  break;
                }
                case 'InvalidUserNameOrPassword': {
                  // this.app.log('Warn', 'Invalid Login Or Password');
                  this.app.say('warn', 'Invalid Login Or Password', 5, undefined, 'right');
                  break;
                }
                case 'UserNotFound': {
                  // this.app.log('Warn', 'User not found');
                  this.app.say('warn', 'User not found', 5, undefined, 'right');
                  break;
                }
                default: {
                  this.app.log('Error', 'Произошла ошибка: ', data.Payload);
                  this.app.say('warn', 'Error: ' + data.Payload.Code + ' ' + data.Payload.Message,
                    10, undefined, undefined, 'OK');
                  break;
                }
              }
            } else if (data.Type === 'Response' && data.Payload.ResultCode === 'Error') {
              if (data.Payload.Error.Code === 'ScriptError') {
                this.app.say('warn', data.Payload.Error.Message,
                  100, undefined, undefined, 'OK');
              } else {
                this.app.log('Error', 'Произошла ошибка: ', data.Payload.Error);
                this.app.say('warn', 'Error: ' + data.Payload.Error.Code + '; ' +
                  (data.Payload.Error.Message ? 'Message: ' + data.Payload.Error.Message : ''),
                  10, undefined, undefined, 'OK');
              }
            }
          },
          complete: () => {
            console.log('warn', 'Message listen complete!');
          }
        });
        clearInterval(interval);
        console.log('ErrorService init');
      }
    }, 100);
  }

  ngOnDestroy() {
    if (this.errorSubscribe) {
      this.errorSubscribe.unsubscribe();
    }
  }

}
