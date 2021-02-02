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
                  //  Message: "Encrypted Message not supported now"
                  break;
                }
                case 'InvalidUserNameOrPassword': {
                  this.app.say('warn', 'Invalid Login Or Password', 5, undefined, 'right');
                  break;
                }
                case 'UserNotFound': {
                  this.app.say('warn', 'User not found', 5, undefined, 'right');
                  break;
                }
                case 'UserAlreadyAuthenticated': {
                  this.app.Authorized = true;
                  break;
                }
                case 'InvalidMessageCode': {
                  this.app.clearSession();
                  break;
                }
                case 'TokenNotFound': {
                  this.app.clearSession();
                  break;
                }
                case 'InsufficientPermission': {
                  this.app.say('warn', 'Error: Insufficient Permission',
                    10, undefined, undefined, 'OK');
                  break;
                }
                default: {
                  this.app.log('Error', 'Произошла ошибка: ', data.Payload);
                  this.app.say('warn', 'Error: ' + data.Payload.Code + ' ' + data.Payload.Message,
                    10, undefined, undefined, 'OK');
                  break;
                }
              }
            }
            // else if (data.Type === 'Response' && data.Payload.ResultCode === 'Error') {
            //   if (data.Payload.Error.Code === 'ScriptError') {
            //     this.app.say('warn', data.Payload.Error.Message,
            //       100, undefined, undefined, 'OK');
            //   } else {
            //     this.app.log('Error', 'Произошла ошибка: ', data.Payload.Error);
            //     this.app.say('warn', 'Error: ' + data.Payload.Error.Code + '; ' +
            //       (data.Payload.Error.Message ? 'Message: ' + data.Payload.Error.Message : ''),
            //       10, undefined, undefined, 'OK');
            //   }
            // }
          },
          complete: () => {
            this.app.log('warn', 'Message listen complete!');
          }
        });
        clearInterval(interval);
      }
    }, 100);
  }

  ngOnDestroy() {
    if (this.errorSubscribe) {
      this.errorSubscribe.unsubscribe();
    }
  }

}
