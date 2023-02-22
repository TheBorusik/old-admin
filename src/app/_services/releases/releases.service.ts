import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {Release} from "../../_components/root/system/releases.next/releases.next.component";

export interface DatabaseSchema {
  Name: string
  Tables: TableSchema[]
}

export interface TableSchema {
  Model: string
  Name: string
  PrimaryKeys: string[]
  DisplayKeys: string[]
  GetModelsCommand: CommandSchema
  GetScriptCommand: CommandSchema
}


export interface CommandSchema {
  Name: string
  Body: object;
  ResultPath: string
}

@Injectable({
  providedIn: 'root'
})
export class ReleasesService {

  constructor(private ws: WebSocketService, public app: AppService) {
  }

  getDatabases = (): Promise<DatabaseSchema[]> => new Promise<DatabaseSchema[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {},
      ProcessName: "AdminArea.Releases.Next.Script.GetRelatedData",
      SaveCompleted: true
    })
      .then(result => resolve(result.Databases))
      .catch(error => reject(error))
  );

  getModels = (table: TableSchema): Promise<any[]> => new Promise<any[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        TableSchema: table
      },
      ProcessName: "AdminArea.Releases.Next.Script.GetModels",
      SaveCompleted: true
    })
      .then(result => resolve(result.Models))
      .catch(error => reject(error))
  );

  getScript = (databaseName: string, table: TableSchema, models: any): Promise<string> => new Promise<string>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        DatabaseName: databaseName,
        TableSchema: table,
        Models: models
      },
      ProcessName: "AdminArea.Releases.Next.Script.Get",
      SaveCompleted: true
    })
      .then(result => resolve(result.Script))
      .catch(error => reject(error))
  );

  getReleases = (): Promise<Release[]> => new Promise<Release[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {},
      ProcessName: "AdminArea.Releases.Next.GetAll",
      SaveCompleted: true
    })
      .then(result => resolve(result.Releases))
      .catch(error => reject(error))
  );

  updateRelease = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Release: release
      },
      ProcessName: "AdminArea.Releases.Next.Update",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );
}
