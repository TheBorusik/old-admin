import {HostBinding, Injectable, isDevMode, NgZone, OnDestroy} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {AppDialogComponent} from '../../_components/app-dialog/app-dialog.component';
import {MatDrawerContainer} from '@angular/material/sidenav';
import {FormBuilder} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import { environment } from '../../../environments/environment';

export class HandlerFile {
  Name: string;
  Body: string;
  Size: string;
  Type: string;
}

export enum Directories {
  Reports = 'Reports',
  Errors = 'Errors',
  Chargebacks = 'Chargebacks'
}

// Принимаемая модель настроек приложения
export interface AppSettings {
  ws_config: {
    url: string,
    reconnectInterval: number,
    reconnectAttempts: number
  };
  state: string;
  couture: boolean;
  commandTimeOut: string;
  encrypted: boolean;
  console_log: boolean;
  console_warn: boolean;
  console_error: boolean;
}

// Модель конфигурации сокета
export interface Socket {
  name: string;
  url: string;
  reconnectInterval?: number;
  reconnectAttempts?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AppService implements OnDestroy {
  settings: AppSettings;
  DeviceId: string;
  privateRSAKey;
  EncryptedKey;
  Login: string;
  TokenId: string;
  HOTPKey: string;
  Authorized: boolean;
  MessageKeyCount: number;
  SessionExpire: string;
  sessionTimeOut: any;
  pingWorker: Worker;
  AuthId: number;
  Permissions: number[] = [];
  Roles: number[] = [];
  AppName: any;
  Fruits: string[] = [
    'Abiu',
    'Açaí',
    'Acerola',
    'Akebi',
    'Ackee',
    'American Mayapple',
    'Apple',
    'Apricot',
    'Araza',
    'Avocado',
    'Banana',
    'Bilberry',
    'Blackberry',
    'Blackcurrant',
    'Black sapote',
    'Blueberry',
    'Boysenberry',
    'Breadfruit',
    'Buddha\'s hand',
    'Cactus pear',
    'Canistel',
    'Cashew',
    'Cempedak',
    'Cherimoya',
    'Cherry',
    'Chico fruit',
    'Cloudberry',
    'Coco De Mer',
    'Coconut',
    'Crab apple',
    'Cranberry',
    'Currant',
    'Damson',
    'Date',
    'Dragonfruit',
    'Durian',
    'Egg Fruit',
    'Elderberry',
    'Feijoa',
    'Fig',
    'Finger Lime',
    'Goji berry',
    'Gooseberry',
    'Grape',
    'Raisin',
    'Grapefruit',
    'Grewia asiatica',
    'Guava',
    'Hala Fruit',
    'Honeyberry',
    'Huckleberry',
    'Jabuticaba',
    'Jackfruit',
    'Jambul',
    'Japanese plum',
    'Jostaberry',
    'Jujube',
    'Juniper berry',
    'Kaffir Lime',
    'Kiwano',
    'Kiwifruit',
    'Kumquat',
    'Lemon',
    'Lime',
    'Loganberry',
    'Longan',
    'Loquat',
    'Lulo',
    'Lychee',
    'Magellan Barberry',
    'Mamey Apple',
    'Mamey Sapote',
    'Mango',
    'Mangosteen',
    'Marionberry',
    'Melon',
    'Cantaloupe',
    'Galia melon',
    'Honeydew',
    'Mouse melon',
    'Musk melon',
    'Watermelon',
    'Miracle fruit',
    'Momordica fruit',
    'Monstera deliciosa',
    'Mulberry',
    'Nance',
    'Nectarine',
    'Orange',
    'Blood orange',
    'Clementine',
    'Mandarine',
    'Tangerine',
    'Papaya',
    'Passionfruit',
    'Pawpaw',
    'Peach',
    'Pear',
    'Persimmon',
    'Plantain',
    'Plum',
    'Prune',
    'Pineapple',
    'Pineberry',
    'Plumcot',
    'Pomegranate',
    'Pomelo',
    'Purple mangosteen',
    'Quince',
    'Raspberry',
    'Salmonberry',
    'Rambutan',
    'Redcurrant',
    'Rose apple',
    'Salal berry',
    'Salak',
    'Sapodilla',
    'Sapote',
    'Satsuma',
    'Soursop',
    'Star apple',
    'Star fruit',
    'Strawberry',
    'Surinam cherry',
    'Tamarillo',
    'Tamarind',
    'Tangelo',
    'Tayberry',
    'Ugli fruit',
    'White currant',
    'White sapote',
    'Ximenia',
    'Yuzu',
    'Bell pepper',
    'Chile pepper',
    'Corn kernel',
    'Cucumber',
    'Eggplant',
    'Jalapeño',
    'Olive',
    'Pea',
    'Pumpkin',
    'Squash',
    'Tomato',
    'Zucchini'
  ];

  root = document.documentElement;
  consoleStyles = {
    h1: 'font: 2em/1 Arial; color: #1976d2;',
    h2: 'font: 1.5em/1 Arial; color: #ff9900;',
    h3: 'font: 1.3em/1 Arial; color: #18ca15;',
    bold: 'font: bold 1em/1 Arial; color: #197068;',
    res: 'font: bold 1em/1 Arial; color: #18ca15;',
    req: 'font: bold 1em/1 Arial; color: #ff9900;',
    warn: 'padding: 0 .5rem; background: orangered; font: 1.6em/1 Arial; color: white;',
    error: 'padding: 0 .5rem; background: red; font: 2em/1 Arial; color: black;'
  };

  isLoaded: boolean;
  wrapper: MatDrawerContainer;
  collapsedMenu: boolean;
  MenuActive: string;
  MenuActiveItem: string;

  AppMode: string;

  constructor(private router: Router, private ngZone: NgZone, private http: HttpClient,
              public dialog: MatDialog, private snackBar: MatSnackBar, public formBuilder: FormBuilder) {
    this.settings = {} as AppSettings;
    this.getStorage('Theme').then(value => {
      if (value) {
        this.html.className = value;
        this.AppMode = value;
      } else {
        this.html.className = 'light-theme';
        this.AppMode = 'light-theme';
      }
    });
  }

  @HostBinding('class') get html() {
    return document.getElementsByTagName('html')[0];
  }

  // Переключить цветовую тему приложения
  changeTheme(theme) {
    localStorage.removeItem('Theme');
    this.html.className = theme;
    this.AppMode = theme;
    localStorage.setItem('Theme', this.html.className);
  }

  // Получить настройки приложения
  getSettings(): Promise<boolean> {
    return new Promise<boolean>(resolve => {
      const config = isDevMode() ? 'assets/config.json' : 'config.json';
      const sub = this.http.get(config).subscribe((data: AppSettings) => {
        this.settings = data;

        this.log('warn', 'App setting: ', this.settings);
        const icon = document.querySelector('link[rel~=\'icon\']') as HTMLLinkElement;
        if (this.settings.ws_config.url.includes('s3')) {
          icon.href = 'assets/SVG/icon_gr.svg';
          this.root.style.setProperty('--logoUrl', `url('assets/SVG/icon_gr.svg')`);
          this.root.style.setProperty('--logoColor', `#3fff10`);
        }
        if (this.settings.ws_config.url.includes('test')) {
          icon.href = 'assets/SVG/icon_rp.svg';
          this.root.style.setProperty('--logoUrl', `url('assets/SVG/icon_rp.svg')`);
          this.root.style.setProperty('--logoColor', `#06ffcf`);
        }
        if (this.settings.ws_config.url.includes('preprod')) {
          icon.href = 'assets/SVG/icon_or.svg';
          this.root.style.setProperty('--logoUrl', `url('assets/SVG/icon_or.svg')`);
          this.root.style.setProperty('--logoColor', `#ff7503`);
        }
        if (this.settings.ws_config.url.includes('b3')) {
          icon.href = 'assets/SVG/icon_df.svg';
          this.root.style.setProperty('--logoUrl', `url('assets/SVG/icon_df.svg')`);
          this.root.style.setProperty('--logoColor', `#e00bff`);
        }
        if (!this.settings.console_log) {
          console.clear();
          this.log('warn', 'ATTENTION!');
          this.log('warn', 'Using this console, you can be exposed to a Self-XSS attack,' +
            ' allowing attackers to act on your behalf and gain access to your data. ' +
            'Do not enter or paste code that you do not understand.');
        }
        this.appName();
        console.log = this.settings.console_log ? console.log : () => {
        };
        console.warn = this.settings.console_warn ? console.warn : () => {
        };
        console.error = this.settings.console_error ? console.error : () => {
        };
        resolve(true);
        sub.unsubscribe();
      });
    });
  }

  appName(copy?) {
    this.AppName = this.Fruits[Math.floor(Math.random() * this.Fruits.length)];
    document.getElementsByTagName('title').item(0).innerHTML = this.AppName;
    const getFontSize = () => {
      return `${(50 - (this.AppName.length * 2))}px`;
    };
    this.root.style.setProperty('--logoFontSize', getFontSize());
    if (copy) {
      this.copyStringToClipboard(this.AppName.replaceAll(' ', '_').toUpperCase(), this.AppName.replaceAll(' ', '_').toUpperCase());
    }
  }

  // Получение идентификатора устройства
  getDeviceId(): Promise<string> {
    return new Promise<string>(resolve => {
      this.getSession('ID').then(result => {
        if (result) {
          resolve(result);
        } else {
          const interval = setInterval(() => {
            let id;
            const fp = document.getElementById('fp');
            if (fp) {
              id = fp.innerHTML;
              if (id) {
                clearInterval(interval);
                const DeviceId = id + ((Math.random() * (99)).toString());
                this.setSession('ID', DeviceId);
                resolve(DeviceId);
              }
            }
          }, 100);
        }
      });
    });
  }

  // Сохранение данных в сессии браузера
  setSession(key, value) {
    sessionStorage.removeItem(key);
    sessionStorage.setItem(key, value);
  }

  // Сохранение данных в хранилище браузера
  setStorage(key, value) {
    localStorage.removeItem(key);
    localStorage.setItem(key, value);
  }

  // Получить данные из сессии браузера
  getSession(key): Promise<string> {
    return new Promise<string>(resolve => {
      const value = sessionStorage.getItem(key);
      resolve(value);
    });
  }

  // Получить данные из хранилища браузера
  getStorage(key): Promise<string> {
    return new Promise<string>(resolve => {
      const value = localStorage.getItem(key);
      resolve(value);
    });
  }

  // Очистка данных сессии браузера
  clearAppData(why?: string) {
    this.Login = null;
    this.TokenId = null;
    this.HOTPKey = null;
    this.MessageKeyCount = null;
    this.Authorized = false;
    this.dialog.closeAll();
    this.navigate('/');
    console.log(why, '- session & app cleared');
  }

  clearSession(why?: string) {
    sessionStorage.removeItem('ID');
    sessionStorage.removeItem('Admin_' + this.DeviceId);
    sessionStorage.removeItem('MessageCount_' + this.DeviceId);
    this.getDeviceId().then(result => this.DeviceId = result);
    clearTimeout(this.sessionTimeOut);
    if (this.pingWorker) {
      this.pingWorker.postMessage('clearPingInterval');
      this.pingWorker.terminate();
    }
    this.clearAppData(why);
  }

  // Валидация JSON объекта
  prettyJson(object: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.textareaResize('senderMessage');
      try {
        const obj = JSON.parse(object);
        object = JSON.stringify(obj, undefined, 2);
        resolve('Success');
      } catch (e) {
        if (e instanceof SyntaxError) {
          const error = e as Error;
          reject(error);
        }
      }
    });
  }

  // JSON.stringify
  stringifyJson = (value: {}): string => JSON.stringify(value, null, 2);

  // JSON.parse
  parseJson = (value: string): string => JSON.parse(value);

  // Автоматическое изменение высоты поля ввода текста
  textareaResize(areaId: string) {
    setTimeout(() => {
      const area = document.getElementById(areaId);
      if (area) {
        area.style.height = 'auto';
        area.style.height = area.scrollHeight + 'px';
      }
    }, 100);
  }

  // Копирование в буфер
  copyStringToClipboard(copyData: string, show?) {
    const el = document.createElement('textarea');
    el.value = copyData;
    el.setAttribute('readonly', '');
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      this.say('accent', show ? show + ' Copied to clipboard' : 'Copied to clipboard');
    } catch (err) {
      this.say('warn', 'Error: Not copied to clipboard');
    }
    document.body.removeChild(el);
  }

  // Логирование приложения
  log(type?: string, message?: string, object?: object) {
    switch (type) {
      case 'warn' : {
        console.warn('%c%s', this.consoleStyles.warn, message ? message : '', object ? object : '');
        break;
      }
      case 'error' : {
        console.error('%c%s', this.consoleStyles.error, message ? message : '', object ? object : '');
        break;
      }
      default : {
        console.log('%c%s', this.consoleStyles[type], message ? message : '', object ? object : '');
        break;
      }
    }
  }

  // Показать сообщение во всплывающем окне
  say(type?: string, message?: string, time?: number, vPos?: any, hPos?: any, action?: string) {
    if (!time) {
      time = 5;
    }
    if (!vPos) {
      vPos = 'top';
    }
    if (!hPos) {
      hPos = 'center';
    }
    switch (type) {
      case 'primary': {
        this.snackBar.open(message, action, {
          panelClass: 'primary-snack-bar',
          duration: time * 1000,
          verticalPosition: vPos,
          horizontalPosition: hPos
        });
        this.log('bold', 'Say: ' + message);
        break;
      }
      case 'success': {
        this.snackBar.open(message, action, {
          panelClass: 'success-snack-bar',
          duration: time * 1000,
          verticalPosition: vPos,
          horizontalPosition: hPos
        });
        this.log('bold', 'Say: ' + message);
        break;
      }
      case 'accent': {
        this.snackBar.open(message, action, {
          panelClass: 'accept-snack-bar',
          duration: time * 1000,
          verticalPosition: vPos,
          horizontalPosition: hPos
        });
        this.log('req', 'Say: ' + message);
        break;
      }
      case 'warn': {
        this.snackBar.open(message, action, {
          panelClass: 'warn-snack-bar',
          duration: time * 1000,
          verticalPosition: vPos,
          horizontalPosition: hPos
        });
        this.log('warn', 'Say: ' + message);
        break;
      }
      default: {
        this.snackBar.dismiss();
        break;
      }
    }
  }

  // Создать диалоговое окно
  dialogue(type: string, icon: string, title: string, subtitle?: any, message?: string, additional?: any): MatDialogRef<any> {
    if (!this.dialog.getDialogById(type + '-dialog')) {
      let dialog;
      dialog = this.dialog.open(AppDialogComponent, {
        id: type + '-dialog',
        width: additional && additional['width'] ? additional['width'] : '450px',
        height: additional && additional['height'] ? additional['height'] : 'auto',
        minWidth: additional && additional['minWidth'] ? additional['minWidth'] : 'auto',
        minHeight: additional && additional['minHeight'] ? additional['minHeight'] : 'auto',
        maxWidth: additional && additional['maxWidth'] ? additional['maxWidth'] : 'auto',
        maxHeight: additional && additional['maxHeight'] ? additional['maxHeight'] : 'auto',
        autoFocus: false,
        disableClose: additional && additional['disableClose'] !== undefined ? additional['disableClose'] : true,
        hasBackdrop: true,
        panelClass: 'dialog'
      });
      dialog.componentInstance.type = type;
      dialog.componentInstance.icon = icon;
      dialog.componentInstance.title = title;
      dialog.componentInstance.subtitle = subtitle;
      dialog.componentInstance.message = message;
      dialog.componentInstance.additional = additional;
      return dialog;
    }
  }

  // Открыть окно редактора кода
  showContext(context: any, title?: string, subtitle?: string, options?: any): void {
    this.dialogue('CodeMirror', 'code',
      title, subtitle, null, {
        CodeMirror: typeof context === 'string' ? context : JSON.stringify(context, null, 2),
        width: '70%',
        height: '70%',
        options: options,
        disableClose: false
      });
  }

  // навигация по приложению
  navigate(destination: string, param?: any, outlet?: object) {
    this.ngZone.run(() => {
      if (param) {
        this.router.navigate([destination, param]).then(() => {
        });
      } else if (outlet) {
        this.router.navigate([destination, {outlets: outlet}]).then(() => {
        });
      } else {
        this.router.navigate([destination]).then(() => {
        });
      }
    });
    if(destination !== '/' && destination.split('/').length > 3){
      this.setSession('LastNavigateAdmin', destination.split('/').slice(0,4).join('/'))
    } else if(destination !== '/'){
      this.setSession('LastNavigateAdmin', destination);
    }
  }

  redirect(params: { Url: string, Method: string, PostData: any }) {
    params.Method = params.Method || 'post';
    const form = document.createElement('form');
    form.setAttribute('method', params.Method);
    form.setAttribute('action', params.Url);
    if (params.PostData) {
      for (const key in params.PostData) {
        if (params.PostData.hasOwnProperty(key)) {
          const hiddenField = document.createElement('input');
          hiddenField.setAttribute('type', 'hidden');
          hiddenField.setAttribute('name', key);
          hiddenField.setAttribute('value', params.PostData[key]);
          form.appendChild(hiddenField);
        }
      }
    }
    document.body.appendChild(form);
    form.submit();
  }

  // Перемещение к элементу
  scrollTo(element, className: string, smooth: boolean): void {
    try {
      const el = document.getElementsByClassName(className);
      const elArray = Array.prototype.slice.call(el) as Element[];
      let count = 0;
      elArray.forEach(val => {
        if (val !== element) {
          count += val.scrollHeight + 10;
        } else if (val === element) {
          if (smooth) {
            this.wrapper['elementRef'].nativeElement.scrollTo({top: count + 160, left: 0, behavior: 'smooth'});
          } else {
            this.wrapper['elementRef'].nativeElement.scrollTo({top: count + 160, left: 0, behavior: 'auto'});
          }
          return;
        }
      });
    } catch (err) {
      this.log('error', 'Error', err);
    }
  }

  // region export


  // exportAsJsonFile(content, fileName, contentType) {
  //   const file = new Blob([content], {type: contentType});
  //   this.saveFile(file, fileName, 'test/json', '.json');
  // }

  exportAsExcelFile(json: any[], fileName: string) {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    // const jsonData: XLSX.WorkSheet = XLSX.utils.sheet_to_json(worksheet);
    const workbook: XLSX.WorkBook = {Sheets: {'data': worksheet}, SheetNames: ['data']};
    const excelBuffer: any = XLSX.write(workbook, {bookType: 'xlsx', type: 'array'});
    this.saveFile(excelBuffer, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8', '.xlsx');
  }

  exportAsCsvFile(json: any[], fileName: string) {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const csvBook = XLSX.utils.sheet_to_csv(worksheet, {FS: ';'});
    this.saveFile(csvBook, fileName, 'text/csv;charset=utf-8', '.csv');

    // const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    // const workbook: XLSX.WorkBook = {Sheets: {'data': worksheet}, SheetNames: ['data']};
    // const buffer: any = XLSX.write(workbook, {bookType: 'csv', type: 'array'});
    // const csv = XLSX.utils.sheet_to_csv(worksheet, {FS: ';'});
    // this.saveFile(csv, fileName, 'text/csv;charset=utf-8', '.csv');

    // const wb = XLSX.utils.book_new()
    // const ws = XLSX.utils.json_to_sheet(json)
    // XLSX.utils.book_append_sheet(wb, ws, excelFileName);
    // XLSX.utils.sheet_to_csv(ws, {FS: ';'});
    //
    // XLSX.writeFile(wb,  excelFileName + '.csv')
  }

  // endregion

  // region import
  importFromExcelFile(handlerType: string, fileEvent): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      let file;
      if (handlerType === 'drop') {
        file = fileEvent[0];
      } else {
        file = fileEvent.target.files[0];
      }
      if (file) {
        let workBook = null;
        let jsonData = null;
        const reader = new FileReader();
        reader.onload = () => {
          const data = reader.result;
          workBook = XLSX.read(data, {type: 'binary'});
          jsonData = workBook.SheetNames.reduce((initial, name) => {
            return XLSX.utils.sheet_to_json(workBook.Sheets[name], {raw: false});
          }, {});
          resolve({jsonData, file});
        };
        reader.readAsBinaryString(file);
      } else {
        reject('noData');
      }
    });
  }

  // endregion

  // Сохранение файла
  saveFile(buffer: any, fileName: string, type: string, extension: string) {
    const data: Blob = new Blob([buffer], {
      type: type
    });
    FileSaver.saveAs(data, fileName + ' ' + new Date().toLocaleString('eng', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    }) + extension);
  }

  // Обработчик файлов
  onFileHandler(handlerType: string, event) {
    let files;
    if (handlerType === 'drop') {
      files = event;
    } else {
      files = event.target.files;
    }
    return new Promise<Array<HandlerFile>>(resolve => {
      let count = files.length;
      const fileList = new Array<HandlerFile>();
      Object.keys(files).forEach(file => {
        const reader = new FileReader();
        reader.readAsDataURL(files[file]);
        reader.onload = () => {
          fileList.push({
            Name: files[file].name,
            Body: reader.result.toString().split(',')[1],
            Size: files[file].size,
            Type: files[file].type
          } as HandlerFile);
          count -= 1;
          if (count <= 0) {
            resolve(fileList);
          }
        };
      });
    });
  }

  // Получить размер файла в удобном формате
  humanFileSize(bytes, si = false, dp = 1) {
    const thresh = si ? 1000 : 1024;
    if (Math.abs(bytes) < thresh) {
      return bytes + ' B';
    }
    const units = si
      ? ['kB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
      : ['KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];
    let u = -1;
    const r = 10 ** dp;
    do {
      bytes /= thresh;
      ++u;
    } while (Math.round(Math.abs(bytes) * r) / r >= thresh && u < units.length - 1);
    return bytes.toFixed(dp) + ' ' + units[u];
  }

  // Убрать повторяющиеся значения в массиве по ключу
  uniq_array(arr, key) {
    const seen = {};
    return arr.filter(function(item) {
      const k = item[key];
      return seen.hasOwnProperty(k) ? false : (seen[k] = true);
    });
  }

  MultipleSort(array: Array<any>, keys: Array<{ name: string, direction: 'asc' | 'desc', subName?: string }>): Array<any> {
    function sortByMultipleKey(keys: Array<{ name: string, direction: 'asc' | 'desc', subName?: string }>) {
      return function(a, b) {
        if (keys.length == 0) {
          return 0;
        }
        const key = keys[0];
        if (key.subName) {
          if (a[key.name][key.subName] < b[key.name][key.subName]) {
            return key.direction === 'desc' ? 1 : -1;
          } else if (a[key.name][key.subName] > b[key.name][key.subName]) {
            return key.direction === 'desc' ? -1 : 1;
          } else {
            return sortByMultipleKey(keys.slice(1))(a, b);
          }
        } else {
          if (a[key.name] < b[key.name]) {
            return key.direction === 'desc' ? 1 : -1;
          } else if (a[key.name] > b[key.name]) {
            return key.direction === 'desc' ? -1 : 1;
          } else {
            return sortByMultipleKey(keys.slice(1))(a, b);
          }
        }

      };
    }

    return array.sort(sortByMultipleKey(keys));
  }

  // Получить дату начала месяца
  // getFirstDayOfMonth(date): Date {
  //   const timezoneOffset = new Date().getTimezoneOffset();
  //   const year = new Date(date).getUTCFullYear();
  //   const month = new Date(date).getUTCMonth();
  //   return new Date(year, month, 1, timezoneOffset / -60, 0, 0, 0);
  // }

  AmountFormatter(Currency: string) {
    return new Intl.NumberFormat('en-US', {
      currency: Currency,
      minimumFractionDigits: 2
    });
  }

  // region Crypto
  generateRSAKey(): Promise<object> {
    return new Promise<object>(resolve => {
      window.crypto.subtle.generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048,
          publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
          hash: {name: 'SHA-256'},
        },
        true,
        ['encrypt', 'decrypt']
      ).then(key => {
        this.privateRSAKey = key.privateKey;
        window.crypto.subtle.exportKey(
          'jwk',
          key.publicKey
        ).then(keyData => {
          resolve({
            alg: keyData.alg,
            e: keyData.e,
            ext: keyData.ext,
            kty: keyData.kty,
            n: keyData.n
          });
        });
      });
    });
  }

  decryptRSA(data): PromiseLike<ArrayBuffer> {
    return window.crypto.subtle.decrypt(
      {
        name: 'RSA-OAEP',
      },
      this.privateRSAKey,
      data
    );
  }

  importRsaKey(pem) {
    const binaryDer = this.base64ToArrayBuffer(pem);
    return window.crypto.subtle.importKey(
      'spki',
      binaryDer,
      {
        name: 'RSA-OAEP',
        hash: 'SHA-256'
      },
      true,
      ['encrypt']
    );
  }

  importAES(EncryptedKey) {
    window.crypto.subtle.importKey(
      'jwk',
      {
        kty: 'oct',
        k: EncryptedKey,
        alg: 'A256GCM',
        ext: true,
      },
      {
        name: 'AES-GCM',
      },
      false,
      ['encrypt', 'decrypt']
    ).then(key => {
      this.EncryptedKey = key;
    });
  }

  encryptAES(data, nonce, additional): PromiseLike<ArrayBuffer> {
    return window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: nonce,
        additionalData: this.textEncode(additional),
        tagLength: 128,
      },
      this.EncryptedKey,
      this.textEncode(data)
    );
  }

  decryptAES(data, nonce): PromiseLike<ArrayBuffer> {
    return window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: this.base64ToArrayBuffer(nonce),
        tagLength: 128,
      },
      this.EncryptedKey,
      this.base64ToArrayBuffer(data)
    );
  }

  getMessageKey(b64u): Promise<any> {
    return new Promise<any>(resolve => {
      const MessageKeyCount = sessionStorage.getItem('MessageCount_' + this.DeviceId);
      if (MessageKeyCount) {
        this.MessageKeyCount = JSON.parse(MessageKeyCount).MessageKeyCount;
      }
      if (this.MessageKeyCount === undefined) {
        this.MessageKeyCount = 0;
      } else {
        this.MessageKeyCount += 1;
      }
      this.setSession('MessageCount_' + this.DeviceId, JSON.stringify({
        MessageKeyCount: this.MessageKeyCount
      }));
      const counter = this.intToBytes(this.MessageKeyCount);
      window.crypto.subtle.importKey('jwk', {
        kty: 'oct',
        k: b64u,
        alg: 'HS1',
        ext: true,
      }, {
        name: 'HMAC',
        hash: {name: 'SHA-1'},
      }, false, ['sign', 'verify'])
        .then(function(key) {
          const data = new Uint8Array((counter));
          window.crypto.subtle.sign({
            name: 'HMAC',
          }, key, data)
            .then(function(signature) {
              const h = new Uint8Array(signature);
              const offset = h[19] & 0xf;
              let v = ((h[offset] & 0x7f) << 24 | (h[offset + 1] & 0xff) << 16 | (h[offset + 2] & 0xff) << 8 | h[offset + 3] & 0xff).toString();
              const result = v.substr(v.length - 6, 6);
              resolve({Key: result, Count: counter[counter.length - 1]});
            });
        });
    });
  }

  b64EncodeUnicode(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
      function toSolidBytes(match, p1) {
        return String.fromCharCode(Number('0x' + p1));
      }));
  }

  b64DecodeUnicode(str) {
    return decodeURIComponent(atob(str).split('')
      .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
  }

  arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  base64ToArrayBuffer(base64) {
    try {
      const binary_string = window.atob(base64);
      const len = binary_string.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
      }
      return bytes;
    } catch (e) {
      return null;
    }
  }

  textEncode(data: string) {
    return new TextEncoder().encode(data);
  }

  textDecode(uint8Array: Uint8Array) {
    return new TextDecoder('utf-8').decode(uint8Array);
  }

  intToBytes(num) {
    let bytes, i;
    bytes = [];
    i = 7;
    while (i >= 0) {
      bytes[i] = num & 255;
      num = num >> 8;
      --i;
    }
    return bytes;
  }

  // endregion

  stringToDate(str: string) {
    if (str === '------' || str === undefined || str === null) {
      return new Date();
    }
    const dateArr = str.split('.');
    dateArr[1] = dateArr.splice(0, 1, dateArr[1])[0];
    return new Date(dateArr.join('.'));
  }

  dataSort(dataSource: MatTableDataSource<any>, directory?: Directories) {
    dataSource.sortingDataAccessor = (item, property) => {
      switch (directory) {
        case Directories.Reports : {
          switch (property) {
            case 'DateTime':
              return this.stringToDate(item.DateTime);
            case 'Period':
              return this.stringToDate(item.Settings.PeriodStart);
            case 'Name':
              return item.Settings.FileName;
            default:
              return item[property];
          }
        }
        case Directories.Errors : {
          switch (property) {
            case 'TimeStamp':
              return this.stringToDate(item.LocaleTime);
            default:
              return item[property];
          }
        }
        case Directories.Chargebacks : {
          switch (property) {
            case 'CreationDate':
              return this.stringToDate(item.CreationDate);
            case 'TransactionDate':
              return this.stringToDate(item.Order.DateTime);
            case 'Deadline':
              return this.stringToDate(item.Deadline);
            case 'Amount':
              return typeof item.Amount === 'string' ? Number(item.Amount.replace(/(\s+)|,/g, '')) : item.Amount;
            default:
              return item[property];
          }
        }
        default : {
          switch (property) {
            case 'DateTime':
              return this.stringToDate(item.DateTime);
            case 'StartTime':
              return this.stringToDate(item.StartTime);
            case 'DownTime':
              return this.stringToDate(item.DownTime);
            case 'LastStateUpdateTime':
              return this.stringToDate(item.LastStateUpdateTime);
            case 'Updated':
              return this.stringToDate(item.Updated);
            case 'Created':
              return this.stringToDate(item.Created);
            case 'ExpiryDate':
              return this.stringToDate(item.TTL);
            case 'RegistryDate':
              return this.stringToDate(item.RegistryDate);
            case 'OrderDate':
              return this.stringToDate(item.OrderDate);
            case 'ExecDateTime':
              return this.stringToDate(item.ExecDateTime);
            case 'StatusTimeStamp':
              return this.stringToDate(item.StatusTimeStamp);
            case 'EndTimestamp':
              return this.stringToDate(item.EndTimestamp);
            case 'RegisterTimestamp':
              return this.stringToDate(item.RegisterTimestamp);
            case 'Amount':
              return typeof item.Amount === 'string' ? Number(item.Amount.replace(/(\s+)|,/g, '')) : item.Amount;
            case 'FeeAmount':
              return typeof item.FeeAmount === 'string' ? Number(item.FeeAmount.replace(/(\s+)|,/g, '')) : item.FeeAmount;
            case 'RestAmount':
              return typeof item.RestAmount === 'string' ? Number(item.RestAmount.replace(/(\s+)|,/g, '')) : item.RestAmount;
            case 'ExecutiveAmount':
              return typeof item.ExecutiveAmount === 'string' ? Number(item.ExecutiveAmount.replace(/(\s+)|,/g, '')) : item.ExecutiveAmount;
            default:
              return item[property];
          }
        }
      }
    };
  }
  ngOnDestroy() {
    this.Authorized = false;
  }
}
