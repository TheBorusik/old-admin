import {Injectable} from '@angular/core';
import {WebSocketSubject, WebSocketSubjectConfig} from 'rxjs/internal-compatibility';
import {distinctUntilChanged, share, takeWhile} from 'rxjs/operators';
import {interval, Observable, Observer, Subject, SubscriptionLike} from 'rxjs';
import {AppService} from '../app/app.service';

export interface WebSocketConfig {
  url: string;
  reconnectInterval?: number;
  reconnectAttempts?: number;
}

export interface WsMessage {
  /// b64string
  Payload: object;
  /// доп данные  b64string
  AdditionalData: string;
  /// признак, что сообщение зашифрованно
  Encrypted: boolean;
  /// шум для сообщения b64string
  Nonce: string;
  /// тег проверки подлинности b64string
  AuthenticationTag: string;
}

export interface Payload {
  /// Тип сообщения
  /// Допустимые типы
  /// Request -
  /// Response -
  /// Event -
  /// Error -
  Type: string;
  /// уникальный идентификатор сообщения
  CorrelationId: string;
  /// Время сообщения в формате ISO 8601 "2012-03-21T05:40Z"
  TimeStamp: string;
  /// Необязательный параметр может присутствовать только в сообщениях типа Request
  /// время жизни сообщения если оно попадает в очередь.
  /// формат [d.]h:mm:ss[.fffffff]
  /// d - Необязательное число дней
  /// h - Количество часов в диапазоне от "0" до "23"
  /// mm - Количество минут в диапазоне от "00" до "59"
  /// ss -  Количество секунд в диапазоне от "00" до "59"
  /// fffffff - Необязательная доля секунды
  TTL: string;
  /// Необязательный параметр может присутствовать только в сообщениях типа Response
  /// Время выполнения запроса
  ExecutionDuration: string;
  /// Типизированное сообщение
  Payload: object;
}

export class Request {
  CorrelationId = 'Request_' + ((Math.random() * (999)).toString());
  TimeStamp = new Date().toJSON();
  Type = 'Request';
  TTL = '00:45:00';
  Payload = {
    Type: null,
    Payload: {},
    Priority: 'Normal'
  };
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  websocket: WebSocketSubject<any>;

  public message: Subject<any> = new Subject<any>();
  public errorMessage: Subject<any> = new Subject<any>();
  public isConnected: boolean;

  public status: Observable<boolean>;
  public reconnectInterval: number;
  public reconnectAttempts: number;
  public serverTime: string;
  private config: WebSocketSubjectConfig<any>;
  private websocketSub: SubscriptionLike;
  private statusSub: SubscriptionLike;
  private reconnection: Observable<number>;
  private connection: Observer<boolean>;

  constructor(private app: AppService) {
    this.app.getSettings().then(result => {
      if (result) {
        this.start();
      }
    });
  }

  public start(): void {
    this.init();
    this.websocket.subscribe(
      (data: any) => {
        if (data.Encrypted) {
          this.app.decryptAES(data.Payload, data.Nonce).then(result => {
            const response = JSON.parse(this.app.textDecode(new Uint8Array(result)));
            this.message.next(response);
          });
        } else {
          const response = JSON.parse(this.app.b64DecodeUnicode(data.Payload));
          this.message.next(response);
        }
      },
      (error: Event) => this.message.error(error)
    );
  }

  public sendMessage(data: Payload | Request, encrypted: boolean): void {
    if (this.isConnected) {
      let sendMessage;
      if (data.Type !== 'Auth') {
        if (encrypted) {
          this.app.getMessageKey(this.app.HOTPKey).then(messageKey => {
            console.log(messageKey);
            const nonce = window.crypto.getRandomValues(new Uint8Array(12));
            const additional = {
              MessageCode: messageKey
            };
            this.app.encryptAES(JSON.stringify(data), nonce, JSON.stringify(additional)).then(result => {
              sendMessage = {
                AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
                Payload: this.app.arrayBufferToBase64(result),
                Encrypted: encrypted,
                Nonce: this.app.arrayBufferToBase64(nonce)
              };
              this.websocket.next(sendMessage);
              console.log('req', 'WS_REQUEST:', sendMessage);
            });
          });
        } else {
          this.app.getMessageKey(this.app.HOTPKey).then(messageKey => {
            const additional = {
              MessageCode: messageKey
            };
            sendMessage = {
              AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
              Payload: this.app.b64EncodeUnicode(JSON.stringify(data)),
            };
            this.websocket.next(sendMessage);
            console.log('req', 'WS_REQUEST:', sendMessage);
          });
        }
      } else {
        sendMessage = {
          Payload: this.app.b64EncodeUnicode(JSON.stringify(data))
        };
        this.websocket.next(sendMessage);
        console.log('req', 'WS_REQUEST:', sendMessage);
      }
    } else {
      console.log('sending failure');
      console.log('warn', 'WS_request DON\'T SEND', data);
      const webSocketError = {
        CorrelationId: null,
        Payload: {Code: 'WS_ERROR!'},
        Type: 'Error',
        SessionInfo: null,
        TimeStamp: null,
      } as any;
      this.errorMessage.next(webSocketError);
      // let trySend = interval(1).pipe(takeWhile((v, index) => index < 5 && !this.websocket));
      // trySend.subscribe({
      //   next: () => {
      //     this.start();
      //     setTimeout(() => {
      //       if (this.isConnected) {
      //         this.sendMessage(data, encrypted);
      //       }
      //     }, 100);
      //     console.log('try sending...');
      //   },
      //   complete: () => {
      //     trySend = null;
      //     if (!this.websocket) {
      //       this.message.complete();
      //       this.connection.next(false);
      //       console.log('sending failure');
      //       console.log('warn', 'WS_request DON\'T SEND', data);
      //       const webSocketError = {
      //         CorrelationId: null,
      //         Payload: {Code: 'WS_ERROR!'},
      //         Type: 'Error',
      //         SessionInfo: null,
      //         TimeStamp: null,
      //       } as any;
      //       this.errorMessage.next(webSocketError);
      //     }
      //   }
      // });
    }
  }

  public stop(disconnect?: boolean): void {
    if (disconnect) {
      this.reconnectInterval = 0;
      this.reconnectAttempts = 0;
    }
    if (this.websocket) {
      this.message.complete();
      this.websocket.unsubscribe();
      this.websocket = null;
      this.connection.next(false);
    }
  }

  private init() {
    this.reconnectInterval = this.app.settings.ws_config.reconnectInterval; // pause between connections
    this.reconnectAttempts = this.app.settings.ws_config.reconnectAttempts; // number of connection attempts

    this.config = {
      url: this.app.settings.ws_config.url,
      closeObserver: {
        next: () => {
          this.websocket = null;
          this.connection.next(false);
        }
      },
      openObserver: {
        next: () => {
          this.connection.next(true);
        }
      }
    };

    // connection status
    this.status = new Observable<boolean>((observer) => {
      this.connection = observer;
    }).pipe(share(), distinctUntilChanged());
    this.message = new Subject<any>();
    this.websocket = new WebSocketSubject(this.config);

    // run reconnect if not connection
    this.statusSub = this.status.subscribe((isConnected) => {
      this.isConnected = isConnected;
      console.log('WebSocket connected: ', isConnected);
      if (!this.reconnection && !isConnected) {
        this.reconnect();
        console.log('reconnect...');
      }
    });

    this.websocketSub = this.message.subscribe({
      next: (data: any) => {
        this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
        console.log(this.serverTime);
        console.log('res', 'WS_RESPONSE:', data);
      },
      error: (error: ErrorEvent) => {
        if (!this.websocket) {
          this.reconnect();
        } else {
          console.log('error', 'WS_ERROR!', error);
        }
      },
      complete: () => {
        console.log('warn', 'WS_COMPLETE!');
      }
    });
  }

  private reconnect(): void {
    this.reconnection = interval(this.reconnectInterval)
      .pipe(takeWhile((v, index) => index < this.reconnectAttempts && !this.websocket));
    this.reconnection.subscribe({
      next: () => {
        this.start();
        console.log('reconnecting...');
      },
      complete: () => {
        this.reconnection = null;
        if (!this.websocket) {
          this.message.complete();
          this.connection.next(false);
          console.log('reconnecting failure');
        }
      }
    });
  }

}
