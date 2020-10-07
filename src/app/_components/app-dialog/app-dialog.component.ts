import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-app-dialog',
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss']
})
export class AppDialogComponent implements OnInit {
  type: string;
  icon: string;
  title: string;
  subtitle?: string;
  message?: string;
  additional?: any;

  InputRequestForm: FormGroup;
  InputRequest: string;
  Submit: boolean;
  content = '';

  constructor(private formBuilder: FormBuilder, private dialog: MatDialog) {
  }

  ngOnInit(): void {
    switch (this.type) {
      case 'InputRequest': {
        this.InputRequestForm = this.formBuilder.group({
          InputRequest: ['', Validators.required]
        });
      }
    }
  }

  validation() {
    // TODO: Create method for validators
  }

  submit() {
    switch (this.type) {
      case 'InputRequest': {
        if (!this.InputRequestForm.invalid) {
          this.Submit = true;
          this.InputRequest = this.InputRequestForm.get('InputRequest').value;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
      }
    }
  }
}
