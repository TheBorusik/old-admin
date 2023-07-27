import {Component, Inject, OnInit} from '@angular/core';
import {Repository} from "../add-system-dialog.component";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../../_services/app/app.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";


export interface DialogData {
  Repositories: Repository[];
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


    this.Form = this.formBuilder.group({
      Repository: [null, Validators.required],
      Branch: [null, Validators.required]
    });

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
