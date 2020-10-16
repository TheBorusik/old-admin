import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import * as CodeMirror from 'codemirror';
import {MatSort} from '@angular/material/sort';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';

@Component({
  selector: 'app-app-dialog',
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss']
})
export class AppDialogComponent implements OnInit, AfterViewInit {
  type: string;
  icon: string;
  title: string;
  subtitle?: string;
  message?: string;
  additional?: any;

  InputRequestForm: FormGroup;
  InputRequestTow: FormGroup;
  InputRequest: string;
  CodeMirror: string
  Submit: boolean;
  content = '';

  // @ViewChild('codeMirror') private codeEditor;
  @ViewChild('codeEditor', {static: false}) codeEditor: CodemirrorComponent;
  constructor(private formBuilder: FormBuilder, private dialog: MatDialog) {
  }

  ngOnInit(): void {
    switch (this.type) {
      case 'InputRequest': {
        this.InputRequestForm = this.formBuilder.group({
          InputRequest: ['', Validators.required],
        });
        break;
      }
      case 'InputRequestTow': {
        this.InputRequestTow = this.formBuilder.group({
          InputOne: ['', Validators.required],
          InputTow: ['', Validators.required],
        });
        break;
      }
    }
  }

  ngAfterViewInit() {
    switch (this.type) {
      case 'CodeMirror': {
        console.log(this.codeEditor);
        this.codeEditor.codeMirror.setValue(this.additional['CodeMirror']);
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
        break;
      }
      case 'InputRequestTow': {
        if (!this.InputRequestTow.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
    }
  }
}
