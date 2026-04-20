import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {Command} from '../web-socket/socket-model';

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


@Injectable({
  providedIn: 'root'
})
export class CrudService {


  constructor(private ws: WebSocketService, public app: AppService) {
  }

  getCrudModels = (): Promise<CrudModel[]> => new Promise<CrudModel[]>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDAction, {
      ServiceType: 'CRUDModels',
      Action: 'GetAll',
      Model: 'CRUDModel',
      Data: {}
    })
      .then(result => resolve(result.Models))
      .catch(error => reject(error))
  );

  addModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Model: model.Name,
      Data: data
    })
      .then(result => resolve(result.Model))
      .catch(error => reject(error))
  );

  updateModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Model: model.Name,
      Data: {
        Model: data
      }
    })
      .then(result => resolve(result.Model))
      .catch(error => reject(error))
  );

  deleteModel = (action: string, model: CrudModel, data: any): Promise<CrudModel> => new Promise<CrudModel>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: action,
      Model: model.Name,
      Data: {
        [model.KeyName]: data[model.KeyName]
      }
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );


  getModelData = (model: CrudModel): Promise<any[]> => new Promise<any[]>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDAction, {
      ServiceType: model.ServiceType,
      Action: 'GetAll',
      Model: model.Name,
      Data: {}
    })
      .then(result => resolve(result.Models))
      .catch(error => reject(error))
  );

  updateConfigTable = (model: CrudModel, data: any): Promise<CrudModel[]> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.GenericCRUDUpdateConfigTable, {
      Model: model,
      Data: data
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

}
