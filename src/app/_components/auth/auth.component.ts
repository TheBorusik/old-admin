import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../_services/app/app.service';
import {WebSocketService} from '../../_services/web-socket/web-socket.service';
import {AdminAreaService} from '../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthComponent implements OnInit {
  AuthForm: FormGroup;

  constructor(private formBuilder: FormBuilder, public app: AppService, public ws: WebSocketService, public admin: AdminAreaService) {
  }

  ngOnInit(): void {
    this.app.clearSession();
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
      this.ws.login(this.AuthForm.get('Login').value, this.AuthForm.get('Password').value);
    }
  }
}
