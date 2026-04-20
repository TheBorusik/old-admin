import {Component, Inject, OnInit} from '@angular/core';
import {Repository} from "../add-system-dialog.component";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";

export interface RepositoryConflict {
  ServiceName: string,
  MergeRequests: string[]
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
      MergeRequest: [null, Validators.required]
    });
  }

  getMergeRequests(repository: Repository) {
    return repository?.MergeRequests ?? [];
  }

  onSubmit() {
    if (this.Form.valid) {
      const { Repository, MergeRequest } = this.Form.value;
      let r = Object.assign({}, Repository);
      delete r.MergeRequests;
      this.dialogRef.close({
        Repository: r,
        MergeRequest: MergeRequest
      })
    }
  }

  filterRepositories(repositories: Repository[], search: string) {
    return repositories.filter(x => x.Name.toLowerCase().includes(search.toLowerCase()))
  }

  ngOnInit(): void {
  }
}
