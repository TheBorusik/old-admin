import {Component, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../_services/app/app.service';
import {MatMenu} from '@angular/material/menu';
import {AuthService} from '../../_services/auth/auth.service';
import {MatDrawerContainer} from '@angular/material/sidenav';

@Component({
  selector: 'app-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.scss']
})
export class RootComponent implements OnInit {
  UserMenuTrigger: boolean;

  @ViewChild(MatMenu, {static: true}) UserMenu: MatMenu;
  @ViewChild('wrapper', {static: false}) set Wrapper(wrapper: MatDrawerContainer) {
    this.app.wrapper = wrapper;
  }

  constructor(public app: AppService, public auth: AuthService) {
  }

  ngOnInit(): void {
    console.log(this.app.Login, this.app.TokenId, this.app.HOTPKey);
    if (!this.app.HOTPKey || !this.app.Login || !this.app.TokenId) {
      this.app.clearSession();
    } else if (!this.app.Authorized) {
      this.auth.reAuth();
    }
  }
}
