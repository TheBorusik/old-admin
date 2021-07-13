import {Injectable} from '@angular/core';
import {WebSocketSubject, WebSocketSubjectConfig} from 'rxjs/webSocket';
import {distinctUntilChanged, share, takeWhile} from 'rxjs/operators';
import {interval, Observable, Observer, Subject, SubscriptionLike} from 'rxjs';
import {AppService} from '../app/app.service';

import hmac_sha1 from 'hmacsha1';

export enum MessageTypes {
  Login = 'Login',
  AuthResult = 'AuthResult',
  ReAuth = 'ReAuth',
  ReAuthResult = 'ReAuthResult',
  Logout = 'Logout',
  Request = 'Request',
  Response = 'Response',
  Event = 'Event',
  Error = 'Error',
  Ping = 'Ping',
  Pong = 'Pong',
  ChangePassword = 'ChangePassword',
  RequireConfirm = 'RequireConfirm',
  ConfirmOperation = 'ConfirmOperation',
  CancelConfirmOperation = 'CancelConfirmOperation',
  RenewConfirmationCode = 'RenewConfirmationCode',
  Subscribe = 'Subscribe',
  Unsubscribe = 'Unsubscribe',
  UnsubscribeAll = 'UnsubscribeAll',
  GetPermissions = 'GetAllPermissions'
}

export enum EventTypes {
  NewTicketAnswerEvent = 'NewTicketAnswerEvent',
  NewTicketQuestionEvent = 'NewTicketQuestionEvent',
  NewTicketEvent = 'NewTicketEvent',
}

export interface Payload {
  Type: MessageTypes;
  CorrelationId: string;
  TimeStamp: string;
  TTL: string;
  ExecutionDuration: string;
  Payload: object;
}

export class Request {
  CorrelationId = 'Request_' + ((Math.random() * (999)).toString());
  TimeStamp = new Date().toJSON();
  Type = 'Request';
  TTL = null;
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
  public messages: Subject<any> = new Subject<any>();
  public events: Subject<any> = new Subject<any>();
  public isConnected: boolean;

  public status: Observable<boolean>;
  public reconnectInterval: number;
  public reconnectAttempts: number;
  public serverTime: string;
  private config: WebSocketSubjectConfig<any>;
  private websocketSub: SubscriptionLike;
  private eventsSub: SubscriptionLike;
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
    // this.ping();
  }

  SendCommand = (type, payload, noLoader?: boolean): Promise<any> => this.Command(type, type, payload, noLoader);

  Command(CorrelationId, Type, Payload, noLoader?: boolean): Promise<any> {
    const Command = new Request();
    Command.CorrelationId = CorrelationId + '_' + ((Math.random() * (999)).toString());
    Command.Payload.Type = Type;
    Command.Payload.Payload = Payload;
    this.sendMessage(Command, true, noLoader);
    return new Promise<any>((resolve, reject) => {
      const sub = this.messages.subscribe(result => {
        if (result.CorrelationId === Command.CorrelationId) {
          if (result.Type === 'Response') {
            const {Payload: {Result, ResultCode, Error}} = result;
            if (ResultCode === 'Success') {
              resolve(Result);
            } else {
              reject(Error.Code + (Error.Message ? ' ' + Error.Message : ''));
              this.app.say('warn', 'Error: ' + Error.Code + (Error.Message ? ' ' + Error.Message : ''),
                100, null, null, 'OK');
            }
          } else {
            reject(result.Payload.Code + (result.Payload.Message ? ' ' + result.Payload.Message : ''));
          }
          sub.unsubscribe();
        }
      });
    });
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
          this.app.say('accent', 'Reconnecting, trying to authorize ...');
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
            if (response.Type === MessageTypes.Event) {
              this.events.next(response);
            } else {
              this.messages.next(response);
            }
          });
        } else {
          const response = JSON.parse(this.app.b64DecodeUnicode(data.Payload));
          if (response.Type === MessageTypes.Event) {
            this.events.next(response);
          } else {
            this.messages.next(response);
          }
        }
      },
      (error: Event) => this.messages.error(error)
    );
  }

  public stop(disconnect?: boolean): void {
    if (disconnect) {
      this.reconnectInterval = 0;
      this.reconnectAttempts = 0;
    }
    if (this.websocket) {
      this.messages.complete();
      this.events.complete();
      this.websocket.unsubscribe();
      this.websocket = null;
      this.connection.next(false);
    }
  }

  public sendMessage(data: Request | Payload, encrypted: boolean, noLoader?: boolean): void {
    // data.CorrelationId = this.generateCorrelationId(data.Payload['Type'] ? data.Payload['Type'] : data.Type);
    if (this.isConnected) {
      let sendMessage;
      data.TTL = data.TTL ? data.TTL : this.app.settings.commandTimeOut;
      if (data.Type !== 'Login') {
        if (encrypted) {
          this.app.getMessageKey(this.app.HOTPKey).then(messageKey => {
            const nonce = window.crypto.getRandomValues(new Uint8Array(12));
            const additional = {
              MessageCode: messageKey,
              MessageKeyCount: this.app.MessageKeyCount,
              StartHOTP: this.app.HOTPKey.slice(0, 4),
              EndHOTP: this.app.HOTPKey.slice(this.app.HOTPKey.length - 4)
            };
            this.app.encryptAES(JSON.stringify(data), nonce, JSON.stringify(additional)).then(result => {
              sendMessage = {
                AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
                Payload: this.app.arrayBufferToBase64(result),
                Encrypted: encrypted,
                Nonce: this.app.arrayBufferToBase64(nonce)
              };
              this.websocket.next(sendMessage);
              if (data.Type !== 'Ping' && data.Type !== 'Pong') {
                this.app.log('req', 'REQUEST:', data);
              }
              if (!noLoader) {
                this.app.isLoaded = true;
              }
            });
          });
        } else {
          this.app.getMessageKey(this.app.HOTPKey).then(messageKey => {
            const additional = {
              MessageCode: messageKey,
              MessageKeyCount: this.app.MessageKeyCount
            };
            sendMessage = {
              AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
              Payload: this.app.b64EncodeUnicode(JSON.stringify(data)),
            };
            this.websocket.next(sendMessage);
            if (data.Type !== 'Ping' && data.Type !== 'Pong') {
              this.app.log('req', 'REQUEST:', data);
            }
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
        Payload: {Code: 'REQUEST DON\'T SEND'},
        Type: 'Error',
        SessionInfo: null,
        TimeStamp: null,
      } as any;
      this.messages.next(webSocketError);
    }
  }

  generateCorrelationId = (type: string): string => `${type}_${(Math.random() * (999)).toString()}`;

  // region Auth
  login(login: string, password: string) {
    if (!this.isConnected) {
      this.start();
    }
    this.app.generateRSAKey().then(key => {
      const hash = hmac_sha1(password, this.app.DeviceId);
      const authMessage = {} as Payload;
      authMessage.CorrelationId = 'Login_' + ((Math.random() * (999)).toString());
      authMessage.TimeStamp = new Date().toJSON();
      authMessage.Type = MessageTypes.Login;
      authMessage.Payload = {
        Login: login,
        Password: hash,
        DeviceId: this.app.DeviceId,
        Encrypted: this.app.settings.encrypted,
        PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 2))
      };
      const auth = this.messages.subscribe(data => {
        if (data.CorrelationId === authMessage.CorrelationId) {
          if (data.Type === MessageTypes.AuthResult) {
            this.app.setStorage('AdminMessageKeyCount', JSON.stringify({
              MessageKeyCount: 0
            }));
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
              this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
            });
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
              this.app.Login = login;
              this.app.TokenId = data.Payload.TokenId;
              this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
              this.app.setStorage('Admin', JSON.stringify({
                Login: login,
                TokenId: data.Payload.TokenId,
                HOTP: this.app.HOTPKey
              }));
              document.cookie = 'FileAccessCookie' + '=' + (data.Payload.FileAccessCookie || '') + '; path=/';
              this.getPermissions();
              this.eventSubscribe();
              setTimeout(() => {
                this.app.Authorized = true;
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
          reAuthMessage.Type = MessageTypes.ReAuth;
          reAuthMessage.Payload = {
            TokenId: this.app.TokenId,
            Encrypted: this.app.settings.encrypted,
            DeviceId: this.app.DeviceId,
            PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 2))
          };
          const reAuth = this.messages.subscribe(data => {
            if (data.CorrelationId === reAuthMessage.CorrelationId) {
              if (data.Type === MessageTypes.ReAuthResult) {
                this.app.setStorage('AdminMessageKeyCount', JSON.stringify({
                  MessageKeyCount: 0
                }));
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
                  this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
                });
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
                  this.app.TokenId = data.Payload.TokenId;
                  this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
                  this.app.setStorage('Admin', JSON.stringify({
                    Login: this.app.Login,
                    TokenId: data.Payload.TokenId,
                    HOTP: this.app.HOTPKey
                  }));
                  document.cookie = 'FileAccessCookie' + '=' + (data.Payload.FileAccessCookie || '') + '; path=/';
                  this.getPermissions();
                  this.eventSubscribe();
                  setTimeout(() => {
                    this.app.Authorized = true;
                  }, 100);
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
    logOutMessage.Type = MessageTypes.Logout;
    logOutMessage.Payload = {};
    const sub = this.messages.subscribe(result => {
      if (result.CorrelationId === logOutMessage.CorrelationId) {
        if (result.Type === 'LogoutResult') {
          this.app.clearSession();
        }
      }
      sub.unsubscribe();
    });
    this.sendMessage(logOutMessage, false);
  }

  getPermissions() {
    const GetPermissions = {} as Payload;
    GetPermissions.CorrelationId = 'GetPermission_' + ((Math.random() * (999)).toString());
    GetPermissions.TimeStamp = new Date().toJSON();
    GetPermissions.Type = MessageTypes.GetPermissions;
    GetPermissions.Payload = {};
    this.sendMessage(GetPermissions, false);
    const sub = this.messages.subscribe(result => {
      if (result.CorrelationId === GetPermissions.CorrelationId) {
        if (result.Type === MessageTypes.GetPermissions) {
          this.app.AuthId = result.Payload.AuthId;
          this.app.Permissions = [...new Set<number>(result.Payload.Permissions.reduce((arr: number[], item) => {
            let permission: number = item.PermissionId;
            arr.push(permission);
            return arr;
          }, []))];
          this.app.Roles = [...new Set<number>(result.Payload.Roles.reduce((arr: number[], item) => {
            let role: number = item.RoleId;
            arr.push(role);
            return arr;
          }, []))];
          sub.unsubscribe();
        }
      }
    });
  }

  // endregion


  ping() {
    setInterval(() => {
      if (this.isConnected && this.app.DeviceId) {
        const PingMessage = {} as Payload;
        PingMessage.CorrelationId = 'Ping_' + ((Math.random() * (999)).toString());
        PingMessage.TimeStamp = new Date().toJSON();
        PingMessage.Type = MessageTypes.Ping;
        PingMessage.Payload = {
          Timestamp: new Date().toJSON(),
        };
        this.sendMessage(PingMessage, false);
      }
    }, 120000);
  }

  pong() {
    const PongMessage = {} as Payload;
    PongMessage.CorrelationId = 'Pong_' + ((Math.random() * (999)).toString());
    PongMessage.TimeStamp = new Date().toJSON();
    PongMessage.Type = MessageTypes.Pong;
    PongMessage.Payload = {
      Timestamp: new Date().toJSON(),
    };
    this.sendMessage(PongMessage, false);
  }

  ConfirmOperation(data) {
    const title = data.Payload.Type ===
    'Token' ? 'Your confirmation code from token ' + data.Payload.AdditionalData.TokenName :
      'Your confirmation code send to ' + '+ * *** *** ' + data.Payload.AdditionalData.LastPhoneNumber;
    const dialog = this.app.dialogue('InputRequest', 'contactless',
      title, null, null,
      {
        width: '20%',
        InputRequest: 'Confirmation code',
        Submit: 'Submit'
      });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const requireConfirm = this.messages.subscribe(result => {
          if (result.CorrelationId === data.CorrelationId) {
            if (result.Type === MessageTypes.Error) {
              this.ConfirmOperation(data);
              requireConfirm.unsubscribe();
            }
          }
        });
        const ConfirmOperation = {} as Payload;
        ConfirmOperation.CorrelationId = data.CorrelationId;
        ConfirmOperation.TimeStamp = new Date().toJSON();
        ConfirmOperation.Type = MessageTypes.ConfirmOperation;
        ConfirmOperation.Payload = {
          OperationCorrelationId: data.Payload.OperationCorrelationId,
          ConfirmCode: dialog.componentInstance.InputRequestForm.get('InputRequest').value
        };
        this.sendMessage(ConfirmOperation, this.app.Authorized);
      } else {
        const CancelConfirmOperation = {} as Payload;
        CancelConfirmOperation.CorrelationId = data.CorrelationId;
        CancelConfirmOperation.TimeStamp = new Date().toJSON();
        CancelConfirmOperation.Type = MessageTypes.CancelConfirmOperation;
        CancelConfirmOperation.Payload = {
          OperationCorrelationId: data.Payload.OperationCorrelationId
        };
        this.sendMessage(CancelConfirmOperation, this.app.Authorized);
      }
    });
  }

  // region Events
  eventSubscribe(EventMask?: [string]) {
    const eventMessage = {} as Payload;
    eventMessage.CorrelationId = 'EventsSubscribe_' + ((Math.random() * (999)).toString());
    eventMessage.TimeStamp = new Date().toJSON();
    eventMessage.Type = MessageTypes.Subscribe;
    eventMessage.Payload = {
      EventMask: EventMask ? EventMask : ['.*']
    };
    this.sendMessage(eventMessage, true);
  }

  eventUnsubscribe(EventMask?: [string]) {
    const eventMessage = {} as Payload;
    eventMessage.CorrelationId = 'EventsUnsubscribe_' + ((Math.random() * (999)).toString());
    eventMessage.TimeStamp = new Date().toJSON();
    eventMessage.Type = MessageTypes.Unsubscribe;
    eventMessage.Payload = {
      EventMask: EventMask ? EventMask : ['.*']
    };
    this.sendMessage(eventMessage, true);
  }

  eventUnsubscribeAll() {
    const eventMessage = {} as Payload;
    eventMessage.CorrelationId = 'EventsUnsubscribeAll_' + ((Math.random() * (999)).toString());
    eventMessage.TimeStamp = new Date().toJSON();
    eventMessage.Type = MessageTypes.Unsubscribe;
    eventMessage.Payload = {};
    this.sendMessage(eventMessage, true);
  }

  // endregion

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
    this.messages = new Subject<any>();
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
    this.websocketSub = this.messages.subscribe({
      next: (data: any) => {
        this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
        if (data.Type !== 'Ping' && data.Type !== 'Pong') {
          this.app.log('res', 'RESPONSE:', data);
        }
        if (data.Type === MessageTypes.Error) {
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
              this.stop(false);
              break;
            }
            case 'TokenInvalidTokenId': {
              this.app.clearSession();
              this.stop(false);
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
            case '2faNotConfigured': {
              this.app.say('warn', 'Two Factor Authentication: Not Configured',
                10, undefined, undefined, 'OK');
              break;
            }
            case '2faOperationNotFound': {
              this.app.say('warn', 'Two Factor Authentication: Operation Not Found',
                10, undefined, undefined, 'OK');
              break;
            }
            case '2faRenewNotAvailable': {
              this.app.say('warn', 'Two Factor Authentication: Renew Not Available',
                10, undefined, undefined, 'OK');
              break;
            }
            case '2faOperationCanceled': {
              this.app.say('warn', 'Two Factor Authentication: Operation Canceled',
                10, undefined, undefined, 'OK');
              break;
            }
            case '2faError': {
              this.app.say('warn', 'Two Factor Authentication: Error',
                10, undefined, undefined, 'OK');
              break;
            }
            case '2faConfirmationCodeIsInvalid': {
              this.app.say('warn', 'Two Factor Authentication: Confirmation Code Is Invalid',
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
        if (data.Type === MessageTypes.Ping) {
          this.pong();
        }
        if (data.Type === MessageTypes.Pong) {
          // public DateTime Timestamp { get; set; }
          // public string SessionId { get; set; }
          // public long AuthId { get; set; }
        }
        if (data.Type === MessageTypes.RequireConfirm) {
          this.ConfirmOperation(data);
        }
        this.app.isLoaded = false;
      },
      error: (error: ErrorEvent) => {
        if (!this.websocket) {
          this.reconnect();
        } else {
          this.app.log('error', 'WebSocket_ERROR!', error);
          this.app.say('warn', 'Connection error, retry later...', 10000, null, null, 'OK');
        }
      },
      complete: () => {
        this.app.log('warn', 'WebSocket_COMPLETE!');
      }
    });
    this.eventsSub = this.events.subscribe({
      next: (data: any) => {
        this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
        this.app.log('res', 'EVENT:', data);
        const {Payload: {Type}} = data;
        switch (Type) {
          case EventTypes.NewTicketQuestionEvent : {
            this.app.say('accent', 'Received a new message from the merchant', 10, 'bottom', 'right');
            break;
          }
          case EventTypes.NewTicketAnswerEvent : {
            break;
          }
          case EventTypes.NewTicketEvent : {
            this.app.say('accent', 'Received a new appeal from the merchant', 10, 'bottom', 'right');
            break;
          }
          default : {
            this.app.say('accent', 'Received a new event' + JSON.stringify(data.Payload.Payload, null, 2), 10, 'bottom', 'right');
            break;
          }
        }
      },
      complete: () => {
        this.app.log('warn', 'Event_COMPLETE!');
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
          this.messages.complete();
          this.connection.next(false);
          this.app.log('warn', 'reconnecting failure');
        }
      }
    });
  }

}
