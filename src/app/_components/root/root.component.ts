import {Component, OnDestroy, ViewChild} from '@angular/core';
import {AppService} from '../../_services/app/app.service';
import {MatMenu} from '@angular/material/menu';
import {MatDrawer, MatDrawerContainer} from '@angular/material/sidenav';
import {WebSocketService} from '../../_services/web-socket/web-socket.service';
import {AuthAdapterService} from '../../_services/auth-adapter/auth-adapter.service';
import {WfmService} from '../../_services/wfm/wfm.service';

@Component({
  selector: 'app-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.scss']
})
export class RootComponent implements OnDestroy {
  UserMenuTrigger: boolean;
  drawer: MatDrawer;
  @ViewChild(MatMenu, {static: false}) UserMenu: MatMenu;

  constructor(public app: AppService, public wfm: WfmService, public authAdapter: AuthAdapterService, public ws: WebSocketService) {
  }

  @ViewChild('wrapper', {static: false}) set Wrapper(wrapper: MatDrawerContainer) {
    this.app.wrapper = wrapper;
  }

  @ViewChild('drawer', {static: false}) set Drawer(drawer: MatDrawer) {
    this.drawer = drawer;
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.drawer.open().then();
        clearInterval(interval);
      }
    }, 100);
  }

  navigation(path: string, menuActive: string, menuActiveItem: string) {
    if (this.wfm.ProcessConfigure && !this.wfm.ProcessConfigure.Locked) {
      this.wfm.hasProcessChanges(this.wfm.ProcessConfigure).then((hasChanges) => {
        if (hasChanges) {
          const dialog = this.app.dialogue('SubmitWarn', 'new_releases', 'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
          dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
              this.app.navigate(path);
              this.app.MenuActive = menuActive;
              this.app.MenuActiveItem = menuActiveItem;
              setTimeout(() => {
                this.wfm.ProcessConfigure = null;
              }, 100);
            }
          });
        } else {
          this.app.navigate(path);
          this.app.MenuActive = menuActive;
          this.app.MenuActiveItem = menuActiveItem;
          setTimeout(() => {
            this.wfm.ProcessConfigure = null;
          }, 100);
        }
      });
    } else {
      this.app.navigate(path);
      this.app.MenuActive = menuActive;
      this.app.MenuActiveItem = menuActiveItem;
      setTimeout(() => {
        this.wfm.ProcessConfigure = null;
      }, 100);
    }

    // if (this.wfm.ProcessConfigure && !this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
    //   const dialog = this.app.dialogue('SubmitWarn', 'new_releases', 'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
    //   dialog.afterClosed().subscribe(() => {
    //     if (dialog.componentInstance.Submit) {
    //       this.app.navigate(path);
    //       this.app.MenuActive = menuActive;
    //       this.app.MenuActiveItem = menuActiveItem;
    //       setTimeout(() => {
    //         this.wfm.ProcessConfigure = null;
    //       }, 100);
    //     }
    //   });
    // } else {
    //   this.app.navigate(path);
    //   this.app.MenuActive = menuActive;
    //   this.app.MenuActiveItem = menuActiveItem;
    //   setTimeout(() => {
    //     this.wfm.ProcessConfigure = null;
    //   }, 100);
    // }
  }

  ngOnDestroy() {
    this.app.MenuActive = null;
    this.app.MenuActiveItem = null;
  }
}
