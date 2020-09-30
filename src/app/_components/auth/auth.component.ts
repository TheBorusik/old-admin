import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../_services/app/app.service';
import {AuthService} from '../../_services/auth/auth.service';
import {ErrorService} from '../../_services/error/error.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthComponent implements OnInit {
  AuthForm: FormGroup;

  constructor(private formBuilder: FormBuilder, public app: AppService, public auth: AuthService,
              private error: ErrorService) {

    // document.getElementById('side-bar')
  }

  ngOnInit(): void {
    this.AuthForm = this.formBuilder.group({
      Login: ['', Validators.required],
      Password: ['', Validators.required]
    });
  }


  validation() {
    // TODO: Create method for validators
  }

  login() {
    if (!this.AuthForm.invalid) {
      this.auth.auth(this.AuthForm.get('Login').value, this.AuthForm.get('Password').value);
    }
  }
}
