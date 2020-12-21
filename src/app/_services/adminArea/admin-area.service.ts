import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

export interface Merchant {
  MercID: number,
  Company: string,
  CompanyEng: string,
  AgreementNumber: string,
  AgreementDate: string,
  INN: string,
  OKPP: string,
  OGRN: string,
  License: string,
  DirectorName: string,
  DirectorSurname: string,
  Phone: string,
  Email: string,
  IsActive: boolean
}

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {

  public SYSTEM_MERCHANTS_DATA: Merchant[] = [];

  constructor(private ws: WebSocketService, public app: AppService) {
  }

}
