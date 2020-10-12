import {Injectable} from '@angular/core';
import {Payload, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {ErrorService} from '../error/error.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  webCheckInterval;
  //         Response,
  //         Event ,
  //         AuthResult ,
  //         ReAuthResult,
  //         RequireConfirm ,
  //         Error

  constructor(private app: AppService, private ws: WebSocketService, private error: ErrorService) {
    this.error.init();
    // this.webChecked();
  }

  webChecked() {
    // let count;
    this.webCheckInterval = setInterval(() => {
      if (window.navigator.onLine === false) {
        // count++;
        this.app.log('Warn', 'Нет соединения. Проверьте подключено ли устройство к интернету.');
        // if (count >= 25) {
        this.app.clearSession();
        // }
      } else {
        if (!this.app.Authorized) {
          this.reAuth();
        }
      }
    }, 5000);
  }

  auth(login: string, password: string) {
    if (!this.ws.isConnected) {
      this.ws.start();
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
      const auth = this.ws.message.subscribe(data => {
        if (data.CorrelationId === authMessage.CorrelationId) {
          if (data.Type === 'AuthResult') {
            this.app.setSession('MessageKeyCount', 0);
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
              this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
            });
            this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
              this.app.Login = login;
              this.app.TokenId = data.Payload.TokenId;
              this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
              this.app.setSession('Login', login);
              this.app.setSession('TokenId', data.Payload.TokenId);
              this.app.setSession('HOTP', this.app.HOTPKey);
              this.app.Authorized = true;
              // ServerTime: "2020-09-30T12:08:40.1464252Z"
              // SessionExpire: "24.00:00:00"
              // SessionExpireDate: "2020-10-24T12:08:40.1463564Z"

              setTimeout(() => {
                this.app.navigate('/home');
              }, 100);
            });
          } else {
            this.logOut();
          }
          auth.unsubscribe();
        }
      });
      this.ws.sendMessage(authMessage, false);
    });
  }

  reAuth() {
    const interval = setInterval(() => {
      if (this.ws.isConnected && this.app.DeviceId) {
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
          console.log(reAuthMessage);
          const reAuth = this.ws.message.subscribe(data => {
            if (data.CorrelationId === reAuthMessage.CorrelationId) {
              if (data.Type === 'ReAuthResult') {
                this.app.setSession('MessageKeyCount', 0);
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
                  this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
                });
                this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
                  this.app.TokenId = data.Payload.TokenId;
                  this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
                  this.app.setSession('TokenId', data.Payload.TokenId);
                  this.app.setSession('HOTP', this.app.HOTPKey);
                  this.app.Authorized = true;
                });
              } else {
                this.logOut();
              }
              reAuth.unsubscribe();
            }
          });
          this.ws.sendMessage(reAuthMessage, false);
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
    const sub = this.ws.message.subscribe(result => {
      if (result.CorrelationId === logOutMessage.CorrelationId) {
        if (result.Type === 'LogoutResult') {
          this.app.clearSession();
        }
      }
      sub.unsubscribe();
    });
    this.ws.sendMessage(logOutMessage, false);
  }
}
