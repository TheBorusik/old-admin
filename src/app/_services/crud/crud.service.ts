import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

export interface CrudModel {
  Name: string;
  Table: string;
  ConfigTable: string;
  ServiceType: string;
  KeyName: string;
  KeyType: string;
  Type: string;
  Identity: boolean;
  Properties: Property[];
  Handlers: string[];
}

export interface Property {
  Name: string;
  Type: string;
  IsRequired?: boolean;
}

enum Command {
  GenericCRUDAction = 'GenericCRUD.Action',
  GenericCRUDUpdateConfigTable = 'GenericCRUD.UpdateConfigTable',
}


@Injectable({
  providedIn: 'root'
})
export class CrudService {


  constructor(private ws: WebSocketService, public app: AppService) {
  }

  getCrudModels = (): Promise<CrudModel[]> => new Promise<CrudModel[]>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDAction, {
      ServiceType: 'CRUDModels',
      Action: 'GetAll',
      Data: {}
    })
      .then(result => resolve(result.Models))
      .catch(error => reject(error))
  );

  addModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Data: data
    })
      .then(result => resolve(result.Model))
      .catch(error => reject(error))
  );

  updateModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Data: {
        Model: data
      }
    })
      .then(result => resolve(result.Model))
      .catch(error => reject(error))
  );

  deleteModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Data: {
        [model.KeyName]: data[model.KeyName]
      }
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );


  getModelData = (model: CrudModel): Promise<CrudModel[]> => new Promise<CrudModel[]>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: 'GetAll',
      Data: {}
    })
      .then(result => resolve(result.Models))
      .catch(error => reject(error))
  );

  updateConfigTable = (model: CrudModel, data: any): Promise<CrudModel[]> => new Promise<any>((resolve, reject) =>
    this.ws.SendCommand(Command.GenericCRUDUpdateConfigTable, {
      Model: model,
      Data: data
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

}
