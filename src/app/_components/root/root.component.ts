import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../_services/app/app.service';
import {MatMenu} from '@angular/material/menu';
import {AuthService} from '../../_services/auth/auth.service';
import {MatDrawerContainer} from '@angular/material/sidenav';
import {AdminAreaService} from '../../_services/adminArea/admin-area.service';

@Component({
  selector: 'app-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.scss']
})
export class RootComponent implements OnInit, OnDestroy {
  UserMenuTrigger: boolean;

  @ViewChild(MatMenu, {static: true}) UserMenu: MatMenu;

  constructor(public app: AppService, public auth: AuthService, private adminArea: AdminAreaService) {
  }

  @ViewChild('wrapper', {static: false}) set Wrapper(wrapper: MatDrawerContainer) {
    this.app.wrapper = wrapper;
  }

  ngOnInit(): void {
    console.log(this.app.Login, this.app.TokenId, this.app.HOTPKey);
    if (!this.app.HOTPKey || !this.app.Login || !this.app.TokenId) {
      this.app.clearSession();
    } else if (!this.app.Authorized) {
      this.auth.reAuth();
    }
  }

  navigation(path: string, menuActive: string, menuActiveItem: string) {
    if (this.adminArea.wfmProcess && !this.adminArea.wfmProcess['Saved'] && !this.adminArea.wfmProcess.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          this.app.navigate(path);
          this.app.MenuActive = menuActive;
          this.app.MenuActiveItem = menuActiveItem;
          setTimeout(() => {
            this.adminArea.wfmProcess = null;
          }, 100);
        }
      });
    } else {
      this.app.navigate(path);
      this.app.MenuActive = menuActive;
      this.app.MenuActiveItem = menuActiveItem;
      setTimeout(() => {
        this.adminArea.wfmProcess = null;
      }, 100);
    }
  }

  ngOnDestroy() {
    this.app.MenuActive = null;
    this.app.MenuActiveItem = null;
  }
}
