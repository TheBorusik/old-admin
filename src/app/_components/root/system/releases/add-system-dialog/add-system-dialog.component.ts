import { Component, Inject, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { AdapterInfo } from '../../../../../_services/admin-area/admin-area.service';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { AppService } from '../../../../../_services/app/app.service';
import { Release } from '../releases.component';
import { ReleasesService } from '../../../../../_services/releases/releases.service';
import { AddRepositoryDialogComponent } from './add-repository-dialog/add-repository-dialog.component';

export interface Repository {
  Id: number;
  Name: string;
  Namespace: string;
  Description: string;
  MergeRequests: MergeRequest[];
  Service: AdapterInfo;
}

export interface Branch {
  Name: string;
}

export interface Branch {

  Name: string
}

export interface MergeRequest {
  IID: string;
  Name: string;
  Url: string;
}

export interface Service {
  Repository: Repository;
  MergeRequest: MergeRequest;
}

export interface DialogData {
  Services: Service[];
  Release: Release;
}

@Component({
  selector: 'app-add-system-dialog',
  templateUrl: './add-system-dialog.component.html',
  styleUrls: ['./add-system-dialog.component.scss'],
})
export class AddSystemDialogComponent implements OnInit {
  public pending: boolean;
  Repositories: Repository[];

  dataSource: MatTableDataSource<Service>;

  dataColumns = ['Repository', 'MergeRequest', 'Action'];

  constructor(
    public dialogRef: MatDialogRef<AddSystemDialogComponent>,
    public app: AppService,
    public dialog: MatDialog,
    public releaseService: ReleasesService,
    @Inject(MAT_DIALOG_DATA)
    public data: DialogData
  ) {
    this.Repositories = [];
    this.dataSource = new MatTableDataSource(
      this.data.Services ? this.data.Services : []
    );
  }

  ngOnInit(): void {
    this.pending = true;
    this.releaseService
      .getRepositories()
      .then((repositories) => {
        this.Repositories = repositories.sort((a, b) => {
          return a.Name < b.Name ? -1 : 1;
        });
      })
      .finally(() => (this.pending = false));
  }

  onSubmit() {
    this.dialogRef.close({
      Services: [...this.dataSource.data],
    });
  }

  AddRepository() {
    // skip added service
    const repositories = this.Repositories.filter((x) => {
      return !this.dataSource.data.some((y) => y.Repository.Name == x.Name);
    });

    const dialogRef = this.dialog.open(AddRepositoryDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: { Repositories: repositories },
    });

    dialogRef.afterClosed().subscribe((service) => {
      console.log(service);
      if (service) {
        const services = [...this.dataSource.data];
        services.push(service);
        this.dataSource.data = services;
      }
    });
  }

  EditRepository(service: Service) {
    const repositories = this.Repositories.filter((x) => {
      return x.Name == service.Repository.Name;
    });

    const conflicts = this.data.Release.Conflicts['StackConflicts'];

    const dialogRef = this.dialog.open(AddRepositoryDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: { Repositories: repositories, RepositoryConflicts: conflicts },
    });

    dialogRef.afterClosed().subscribe((newService) => {
      if (newService) {
        const services = [...this.dataSource.data];
        const editServices = services.find(
          (x) => x.Repository.Name == service.Repository.Name
        );
        editServices.MergeRequest = newService.MergeRequest;
        this.dataSource.data = services;
      }
    });
  }

  deleteRepository(service: Service) {
    this.dataSource.data = this.dataSource.data.filter(
      (x) => x.Repository.Name != service.Repository.Name
    );
  }
}
