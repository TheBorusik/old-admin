import {Component, Inject, OnInit} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {AdapterInfo} from "../../../../../_services/admin-area/admin-area.service";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {Release} from "../releases.component";
import {ReleasesService} from "../../../../../_services/releases/releases.service";
import {AddRepositoryDialogComponent} from "./add-repository-dialog/add-repository-dialog.component";

export interface Repository {
  Id: number;
  Path: number;
  Name: number;
  Namespace: string;
  Description: string;
  Branches: RepositoryBranch[]
  Service: AdapterInfo

}


export interface RepositoryBranch {
  Name: string;
  Url: string;
  Commit: RepositoryBranchCommit;
}

export interface RepositoryBranchCommit {
  Id: string;
  Url: number;
  Title: number;
  Message: string;
}

export interface Service {
  Service: AdapterInfo,
  Branch: RepositoryBranch
}


export interface DialogData {
  Services: Service[]
  Release: Release;
}

@Component({
  selector: 'app-add-system-dialog',
  templateUrl: './add-system-dialog.component.html',
  styleUrls: ['./add-system-dialog.component.scss']
})
export class AddSystemDialogComponent implements OnInit {
  public pending: boolean;
  Repositories: Repository[]

  dataSource: MatTableDataSource<Service>

  dataColumns = ['ServiceName', 'Branch', 'Action'];


  constructor(public dialogRef: MatDialogRef<AddSystemDialogComponent>,
              public app: AppService,
              public dialog: MatDialog,
              public releaseService: ReleasesService,
              @Inject(MAT_DIALOG_DATA)
              public data: DialogData
  ) {

    this.Repositories = [];
    this.dataSource = new MatTableDataSource(this.data.Services);
  }

  ngOnInit(): void {
    this.pending = true;
    this.releaseService.getRepositories()
      .then(repositories => {
        this.Repositories = repositories.sort((a, b) => {
          return (a.Service.ServiceName < b.Service.ServiceName) ? -1 : 1
        });
      })
      .finally(() => this.pending = false)
  }

  onSubmit() {
    this.dialogRef.close({
      Services: [...this.dataSource.data]
    });
  }

  AddRepository() {

    const repositories = this.Repositories.filter(x => {
      return !this.dataSource.data.some(y => y.Service.ServiceName == x.Service.ServiceName)
    });

    const dialogRef = this.dialog.open(AddRepositoryDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {Repositories: repositories}
    });

    dialogRef.afterClosed().subscribe(service => {
      if (service) {
        const services = [...this.dataSource.data];
        services.push(service);
        this.dataSource.data = services;
      }
    })
  }

  EditRepository(service: Service) {
    const repositories = this.Repositories.filter(x => {
      return x.Service.ServiceName == service.Service.ServiceName
    });

    const conflicts = this.data.Release.Conflicts['StackConflicts'];

    const dialogRef = this.dialog.open(AddRepositoryDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {Repositories: repositories, RepositoryConflicts: conflicts}
    });

    dialogRef.afterClosed().subscribe(newService => {
      if (newService) {
        const services = [...this.dataSource.data];
        const editServices = services.find(x=>x.Service.ServiceName == service.Service.ServiceName);
        editServices.Branch = newService.Branch;
        this.dataSource.data = services;
      }
    })
  }

  deleteRepository(service: Service) {
    this.dataSource.data = this.dataSource.data.filter(x => x.Service.ServiceName != service.Service.ServiceName)
  }

}
