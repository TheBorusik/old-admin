import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {

  constructor(private ws: WebSocketService, public app: AppService) {
  }

}
