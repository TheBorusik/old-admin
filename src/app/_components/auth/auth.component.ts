import {ChangeDetectionStrategy, Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../_services/app/app.service';
import {WebSocketService} from '../../_services/web-socket/web-socket.service';
import {AdminAreaService} from '../../_services/admin-area/admin-area.service';
import {MatDrawer} from '@angular/material/sidenav';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthComponent implements OnInit {
  AuthForm: FormGroup;
  drawer: MatDrawer;

  constructor(private formBuilder: FormBuilder, public app: AppService, public ws: WebSocketService, public admin: AdminAreaService) {
  }

  @ViewChild('authDrawer', {static: false}) set Drawer(drawer: MatDrawer) {
    this.drawer = drawer;
    setTimeout(() => {
      this.drawer.open().then();
    });
  }

  ngOnInit(): void {
    this.AuthForm = this.formBuilder.group({
      Login: ['', Validators.required],
      Password: ['', Validators.required]
    });
    if (this.app.Authorized) {
      this.app.navigate('/home');
    } else {
      this.app.clearSession();
      document.getElementById('login').focus();
    }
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
