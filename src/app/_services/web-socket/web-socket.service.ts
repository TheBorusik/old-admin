import {Injectable} from '@angular/core';
import {WebSocketSubject, WebSocketSubjectConfig} from 'rxjs/internal-compatibility';
import {distinctUntilChanged, share, takeWhile} from 'rxjs/operators';
import {interval, Observable, Observer, Subject, SubscriptionLike} from 'rxjs';
import {AppService} from '../app/app.service';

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
  TTL = '00:00:10';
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
  webCheckInterval;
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
    this.webChecked();
  }

  webChecked() {
    this.webCheckInterval = setInterval(() => {
      if (window.navigator.onLine === false) {
        if (this.app.Authorized) {
          this.app.say('warn', 'No Internet Connection', 10000, null, null, 'OK');
          this.app.Authorized = false;
        }
      } else {
        if (!this.app.Authorized && this.app.HOTPKey && this.app.Login && this.app.TokenId) {
          this.app.say('primary', 'Reconnecting, trying to authorize ...');
          this.start();
        } else if (!this.app.HOTPKey || !this.app.Login || !this.app.TokenId) {
          if (this.app.Authorized) {
            this.app.clearSession();
          }
        }
      }
    }, 5000);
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

  public sendMessage(data: Request | Payload, encrypted: boolean): void {
    // data.CorrelationId = this.generateCorrelationId(data.Payload['Type'] ? data.Payload['Type'] : data.Type);
    if (this.isConnected) {
      let sendMessage;
      if (data.Type !== 'Auth') {
        if (encrypted) {
          this.app.getMessageKey(this.app.HOTPKey).then(messageKey => {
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
              this.app.log('req', 'REQUEST:', data);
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
            this.app.log('req', 'REQUEST:', data);
          });
        }
      } else {
        sendMessage = {
          Payload: this.app.b64EncodeUnicode(JSON.stringify(data))
        };
        this.websocket.next(sendMessage);
        this.app.log('req', 'REQUEST:', data);
      }
    } else {
      this.app.log('warn', 'REQUEST DON\'T SEND', data);
      const webSocketError = {
        CorrelationId: null,
        Payload: {Code: 'WebSocket_ERROR!'},
        Type: 'Error',
        SessionInfo: null,
        TimeStamp: null,
      } as any;
      this.errorMessage.next(webSocketError);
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

  generateCorrelationId = (type: string): string => `${type}_${(Math.random() * (999)).toString()}`;

  auth(login: string, password: string) {
    if (!this.isConnected) {
      this.start();
    }
    this.app.generateRSAKey().then(key => {
      const authMessage = {} as Payload;
      authMessage.CorrelationId = 'Auth_' + ((Math.random() * (999)).toString());
      authMessage.TimeStamp = new Date().toJSON();
      authMessage.Type = 'Auth';
      authMessage.Payload = {
        Login: login,
        Password: this.app.b64EncodeUnicode(password),
        DeviceId: this.app.DeviceId,
        Encrypted: this.app.settings.encrypted,
        PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 4))
      };
      const auth = this.message.subscribe(data => {
        if (data.CorrelationId === authMessage.CorrelationId) {
          if (data.Type === 'AuthResult') {
            this.app.setStorage('MessageKeyCount', 0);
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
              this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
            });
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
              this.app.Login = login;
              this.app.TokenId = data.Payload.TokenId;
              this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
              this.app.setSession('Login', login);
              this.app.setSession('TokenId', data.Payload.TokenId);
              this.app.setStorage('HOTP', this.app.HOTPKey);
              this.app.Authorized = true;
              setTimeout(() => {
                this.app.navigate('/home');
              }, 100);
            });
          }
          auth.unsubscribe();
        }
      });
      this.sendMessage(authMessage, false);
    });
  }

  reAuth() {
    clearInterval(this.webCheckInterval);

    const interval = setInterval(() => {
      if (!this.isConnected) {
        this.start();
      }
      if (this.isConnected && this.app.DeviceId) {
        clearInterval(interval);
        this.app.generateRSAKey().then(key => {
          const reAuthMessage = {} as Payload;
          reAuthMessage.CorrelationId = 'ReAuth_' + ((Math.random() * (999)).toString());
          reAuthMessage.TimeStamp = new Date().toJSON();
          reAuthMessage.Type = 'ReAuth';
          reAuthMessage.Payload = {
            TokenId: this.app.TokenId,
            Encrypted: this.app.settings.encrypted,
            DeviceId: this.app.DeviceId,
            PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 4))
          };
          const reAuth = this.message.subscribe(data => {
            if (data.CorrelationId === reAuthMessage.CorrelationId) {
              if (data.Type === 'ReAuthResult') {
                this.app.setStorage('MessageKeyCount', 0);
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
                  this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
                });
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
                  this.app.TokenId = data.Payload.TokenId;
                  this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
                  this.app.setSession('TokenId', data.Payload.TokenId);
                  this.app.setStorage('HOTP', this.app.HOTPKey);
                  this.app.Authorized = true;
                });
                this.webChecked();
              } else if (data.Type === 'Error' && data.Payload.Code === 'UserAlreadyAuthenticated') {
                this.webChecked();
              }
              reAuth.unsubscribe();
            }
          });
          this.sendMessage(reAuthMessage, false);
        });
      }
    }, 100);
  }

  logOut() {
    const logOutMessage = {} as Payload;
    logOutMessage.CorrelationId = 'LogOut_' + ((Math.random() * (999)).toString());
    logOutMessage.TimeStamp = new Date().toJSON();
    logOutMessage.Type = 'Logout';
    logOutMessage.Payload = {};
    const sub = this.message.subscribe(result => {
      if (result.CorrelationId === logOutMessage.CorrelationId) {
        if (result.Type === 'LogoutResult') {
          this.app.clearSession();
        }
      }
      sub.unsubscribe();
    });
    this.sendMessage(logOutMessage, false);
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
    this.status = new Observable<boolean>((observer) => {
      this.connection = observer;
    }).pipe(share(), distinctUntilChanged());
    this.message = new Subject<any>();
    this.websocket = new WebSocketSubject(this.config);
    this.statusSub = this.status.subscribe((isConnected) => {
      this.isConnected = isConnected;
      this.app.log('h3', 'WebSocket connected: ' + isConnected);
      if (!this.reconnection && !isConnected) {
        this.reconnect();
        this.app.log('bold', 'reconnect...');
      }
      if (!this.app.HOTPKey || !this.app.Login || !this.app.TokenId) {
        this.app.clearSession();
      } else if (isConnected === true && this.app.HOTPKey && this.app.Login && this.app.TokenId) {
        this.reAuth();
      }
    });
    this.websocketSub = this.message.subscribe({
      next: (data: any) => {
        this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
        this.app.log('res', 'RESPONSE:', data);
      },
      error: (error: ErrorEvent) => {
        if (!this.websocket) {
          this.reconnect();
        } else {
          this.app.log('error', 'WebSocket_ERROR!', error);
        }
      },
      complete: () => {
        this.app.log('warn', 'WebSocket_COMPLETE!');
      }
    });
  }

  private reconnect(): void {
    this.reconnection = interval(this.reconnectInterval)
      .pipe(takeWhile((v, index) => index < this.reconnectAttempts && !this.websocket));
    this.reconnection.subscribe({
      next: () => {
        this.start();
      },
      complete: () => {
        this.reconnection = null;
        if (!this.websocket) {
          this.message.complete();
          this.connection.next(false);
          this.app.log('warn', 'reconnecting failure');
        }
      }
    });
  }
}
