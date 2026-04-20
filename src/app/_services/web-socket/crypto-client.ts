// import {RequestPayload, WsMessage} from './socket-model';
//
// export class CryptoClient {
//   private HTOPKey: any;
//   private MessageKeyCount: any;
//   private EncryptedKey!: CryptoKey;
//   private privateRSAKey!: CryptoKey;
//   private publicRSAKey!: string;
//   private textEncoder: TextEncoder;
//   private textDecoder: TextDecoder;
//
//   constructor() {
//     this.MessageKeyCount = 0;
//     this.textEncoder = new TextEncoder();
//     this.textDecoder = new TextDecoder('utf-8');
//     this.generateRSAKey().then(key => {
//       this.publicRSAKey = this.b64EncodeUnicode(JSON.stringify(key));
//     });
//   }
//
//   setAuth = async (data: any) => {
//     const encryptedKeyBuffer = await this.decryptRSA(this.base64ToArrayBuffer(data.EncryptedKey));
//     this.EncryptedKey = await this.importAES(this.textDecode(new Uint8Array(encryptedKeyBuffer)));
//     const hotPKeyBuffer = await this.decryptRSA(this.base64ToArrayBuffer(data.HOTPKey));
//     this.HTOPKey = this.textDecode(new Uint8Array(hotPKeyBuffer));
//   };
//
//   decryptMessage = async (data: any): Promise<RequestPayload<object>> => {
//     if (data.Encrypted) {
//       const result = await this.decryptAES(data.Payload, data.Nonce);
//       return JSON.parse(result);
//     } else {
//       return JSON.parse(this.b64DecodeUnicode(data.Payload));
//     }
//   };
//
//   encryptMessage = async (message: any): Promise<WsMessage> => {
//     const messageKey = await this.getMessageKey(this.HTOPKey);
//     const nonce = window.crypto.getRandomValues(new Uint8Array(12));
//     const additional = {MessageCode: messageKey};
//     const result = await this.encryptAES(JSON.stringify(message), nonce, JSON.stringify(additional));
//     return {
//       AdditionalData: this.b64EncodeUnicode(JSON.stringify(additional)),
//       Payload: this.arrayBufferToBase64(result),
//       Encrypted: true,
//       Nonce: this.arrayBufferToBase64(nonce)
//     };
//   };
//
//   geMessageCount = (): string => {
//     return this.MessageKeyCount;
//   };
//
//   getPublicKey = (): string => {
//     return this.publicRSAKey;
//   };
//
//   generateRSAKey = async (): Promise<JsonWebKey> => {
//     const key = await window.crypto.subtle.generateKey(
//       {
//         name: 'RSA-OAEP',
//         modulusLength: 2048,
//         publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
//         hash: {name: 'SHA-256'},
//       },
//       true,
//       ['encrypt', 'decrypt']
//     );
//     this.privateRSAKey = key.privateKey;
//     const keyData = await window.crypto.subtle.exportKey(
//       'jwk',
//       key.publicKey
//     );
//     return {
//       alg: keyData.alg,
//       e: keyData.e,
//       ext: keyData.ext,
//       kty: keyData.kty,
//       n: keyData.n
//     };
//   };
//
//   decryptRSA = async (data: DataView | ArrayBuffer): Promise<ArrayBuffer> => await window.crypto.subtle.decrypt(
//     {name: 'RSA-OAEP'},
//     this.privateRSAKey,
//     data
//   );
//
//   importAES = async (EncryptedKey: string): Promise<CryptoKey> => await window.crypto.subtle.importKey(
//     'jwk',
//     {kty: 'oct', k: EncryptedKey, alg: 'A256GCM', ext: true},
//     {name: 'AES-GCM'} as any,
//     false,
//     ['encrypt', 'decrypt']
//   );
//
//   encryptAES = async (data: string, nonce: Uint8Array, additional: string): Promise<ArrayBuffer> => await window.crypto.subtle.encrypt(
//     {
//       name: 'AES-GCM',
//       iv: nonce,
//       additionalData: this.textEncode(additional),
//       tagLength: 128,
//     },
//     this.EncryptedKey,
//     this.textEncode(data)
//   );
//
//   decryptAES = async (data: any, nonce: any): Promise<string> => {
//     const result = await window.crypto.subtle.decrypt({
//         name: 'AES-GCM',
//         iv: this.base64ToArrayBuffer(nonce),
//         tagLength: 128,
//       },
//       this.EncryptedKey,
//       this.base64ToArrayBuffer(data));
//     return this.textDecode(new Uint8Array(result));
//   };
//
//   getMessageKey = async (b64u: any): Promise<any> => {
//     this.MessageKeyCount++;
//     const counter = this.intToBytes(this.MessageKeyCount);
//     const data = new Uint8Array((counter));
//     const key = await window.crypto.subtle.importKey(
//       'jwk',
//       {kty: 'oct', k: b64u, alg: 'HS1', ext: true},
//       {name: 'HMAC', hash: {name: 'SHA-1'}},
//       false,
//       ['sign', 'verify']
//     );
//     const signature = await window.crypto.subtle.sign({name: 'HMAC'} as any, key, data);
//     const h = new Uint8Array(signature);
//     const offset = h[19] & 0xf;
//     let v: string;
//     let a = (h[offset] & 0x7f) * 16777216;
//     let b = (h[offset + 1] & 0xff) * 65536;
//     let c = (h[offset + 2] & 0xff) * 256;
//     let d = h[offset + 3] & 0xff;
//     v = (a |
//       b |
//       c | d).toString();
//     return v.substr(v.length - 6, 6);
//   };
//
//   b64EncodeUnicode = (str: string | number | boolean) => {
//     return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
//       function toSolidBytes(match, p1) {
//         return String.fromCharCode(Number('0x' + p1));
//       }));
//   };
//
//   b64DecodeUnicode = (str: string) => decodeURIComponent(atob(str).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
//
//   arrayBufferToBase64 = (buffer: Iterable<number> | ArrayBuffer): string => {
//     let binary = '';
//     const bytes = new Uint8Array(buffer as any);
//     const len = bytes.byteLength;
//     for (let i = 0; i < len; i++) {
//       binary += String.fromCharCode(bytes[i]);
//     }
//     return window.btoa(binary);
//   };
//
//   base64ToArrayBuffer = (base64: string): Uint8Array => {
//     const binaryString = window.atob(base64);
//     const len = binaryString.length;
//     const bytes = new Uint8Array(len);
//     for (let i = 0; i < len; i++) {
//       bytes[i] = binaryString.charCodeAt(i);
//     }
//     return bytes;
//   };
//
//   textEncode = (data: string): Uint8Array => this.textEncoder.encode(data);
//
//   textDecode = (uint8Array: Uint8Array): string => this.textDecoder.decode(uint8Array);
//
//   intToBytes(num: number) {
//     let bytes;
//     let i;
//     bytes = [];
//     i = 7;
//     while (i >= 0) {
//       bytes[i] = num & 255;
//       num = num >> 8;
//       --i;
//     }
//     return bytes;
//   }
//
// }
