import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';
import {Repository} from "../../_components/root/system/releases/add-system-dialog/add-system-dialog.component";
import {Release} from "../../_components/root/system/releases/releases.component";

export interface DatabaseSchema {
  Name: string
  Tables: TableSchema  []
}

export const CustomTable: TableSchema = {Name: "custom", Model: "Script"}

export interface TableSchema {
  Model?: string
  Name: string
  Columns?: ColumnSchema[]
  GetModelsCommand?: CommandSchema
  GetScriptCommand?: CommandSchema
}

export interface ColumnSchema {
  Name: string;
  Property: string;
  IsPrimary: boolean;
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

  getTimespentsFile = (sprint: string): Promise<any[]> => new Promise<any[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Sprint: sprint
      },
      ProcessName: "System.Jira.GetTimeSpent",
      SaveCompleted: true
    })
      .then(result => resolve(result.FileUrl))
      .catch(error => reject(error))
  );

  getTaskTimespents = (task: string): Promise<any[]> => new Promise<any[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Task: task
      },
      ProcessName: "System.Jira.Issue.GetWorklogs",
      SaveCompleted: true
    })
      .then(result => resolve(result.TimeSpents))
      .catch(error => reject(error))
  );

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

  searchRelease = (taskNUmber: string): Promise<Release[]> => new Promise<Release[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        TaskNumber: taskNUmber,
      },
      ProcessName: "AdminArea.Releases.SearchByTask",
      SaveCompleted: true
    })
      .then(result => resolve(result.Releases))
      .catch(error => reject(error))
  );

  getReleases = (states: string[] = [], ids?: number[]): Promise<Release[]> => new Promise<Release[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        States: states,
        Ids: ids
      },
      ProcessName: "AdminArea.Releases.GetAll",
      SaveCompleted: true
    })
      .then(result => resolve(result.Releases))
      .catch(error => reject(error))
  );

  getReleaseDetails = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {Release: release},
      ProcessName: "AdminArea.Releases.Next.GetDetails",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  addRelease = (jira: string): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Jira: jira
      },
      ProcessName: "AdminArea.Releases.Create",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  updateRelease = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Release: release
      },
      ProcessName: "AdminArea.Releases.Update",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  isReleaseReadyToBuild = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("AdminArea.Releases.Validate", {
      Release: release
    }, false, "00:01:00"
    )
      .then(result => {
        resolve(result.Release)
      })
      .catch(error => reject(error))
  );

  buildRelease = (release: Release, message: string): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("AdminArea.Releases.Build", {
        Release: release,
        Message: message
      }, false, "00:06:00"
    )
      .then(result => {
        resolve(result.Release)
      })
      .catch(error => reject(error))
  );

  joinReleases = (releases: Release[]): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Releases: releases
      },
      ProcessName: "AdminArea.Releases.Join",
      SaveCompleted: true
    })
      .then(result => {
        resolve(result.Release)
      })
      .catch(error => reject(error))
  );

  makeReleaseFile = (release: Release): Promise<string> => new Promise<string>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Release: release
      },
      ProcessName: "AdminArea.Releases.Next.MakeFile",
      SaveCompleted: true
    })
      .then(result => resolve(result.FileId))
      .catch(error => reject(error))
  );

  deleteRelease = (releaseId: number): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Id: releaseId
      },
      ProcessName: "AdminArea.Releases.Delete",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  approveRelease = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Release: release
      },
      ProcessName: "AdminArea.Releases.Approve",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  draftRelease = (release: Release): Promise<Release> => new Promise<Release>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Release: release
      },
      ProcessName: "AdminArea.Releases.Draft",
      SaveCompleted: true
    })
      .then(result => resolve(result.Release))
      .catch(error => reject(error))
  );

  getServices = (): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {},
      ProcessName: "AdminArea.Releases.GetServices",
      SaveCompleted: true
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  getSystem = (adapters: any[], applications: any[]): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {
        Adapters: adapters,
        Applications: applications,
      },
      ProcessName: "AdminArea.Releases.Next.Configurations.GetRelatedData",
      SaveCompleted: true
    })
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  getRepositories = (): Promise<Repository[]> => new Promise<Repository[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {},
      ProcessName: "AdminArea.Releases.Configurations.GetRelatedData",
      SaveCompleted: true
    })
      .then(result => resolve(result.Repositories))
      .catch(error => reject(error))
  );

  getJoinRelatedData = (): Promise<Release[]> => new Promise<Release[]>((resolve, reject) =>
    this.ws.Command("Developer.Execute", {
      SaveManual: true,
      InitialData: {},
      ProcessName: "AdminArea.Releases.Join.GetRelatedData",
      SaveCompleted: true
    })
      .then(result => resolve(result.Releases))
      .catch(error => reject(error))
  );
}
