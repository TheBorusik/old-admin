import {Component, Inject, OnInit} from '@angular/core';
import {Repository} from "../add-system-dialog.component";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";


export interface RepositoryConflict {
  ServiceName: string,
  Branches: string[]
}

export interface DialogData {
  Repositories: Repository[];
  RepositoryConflicts: RepositoryConflict[]

}

@Component({
  selector: 'app-add-repository-dialog',
  templateUrl: './add-repository-dialog.component.html',
  styleUrls: ['./add-repository-dialog.component.scss']
})
export class AddRepositoryDialogComponent implements OnInit {

  public pending: boolean;
  Form: FormGroup;

  constructor(public dialogRef: MatDialogRef<AddRepositoryDialogComponent>,
              public app: AppService,
              private formBuilder: FormBuilder,
              @Inject(MAT_DIALOG_DATA)
              public data: DialogData) {

    const repository = data.Repositories.length == 1 ? data.Repositories[0] : null;

    this.Form = this.formBuilder.group({
      Repository: [repository, Validators.required],
      Branch: [null, Validators.required]
    });

  }

  getBranches(repository: Repository) {
    const branches = repository && this.data.RepositoryConflicts
      ? this.data.RepositoryConflicts.find(x => x.ServiceName == repository.Service.ServiceName).Branches
      : [];

    return repository?.Branches.filter(x => !branches.some(y => x.Name == y)) ?? [];
  }

  onSubmit() {
    if (this.Form.valid) {
      const {Repository, Branch} = this.Form.value;
      this.dialogRef.close({
        Service: Repository.Service,
        Branch: Branch
      })
    }
  }

  filterRepositories(repositories: Repository[], search: string) {
    return repositories.filter(x => x.Service.ServiceName.toLowerCase().includes(search.toLowerCase()))
  }

  ngOnInit(): void {

  }

}
