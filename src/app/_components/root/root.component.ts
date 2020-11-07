import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../_services/app/app.service';
import {MatMenu} from '@angular/material/menu';
import {MatDrawerContainer} from '@angular/material/sidenav';
import {WfmService} from '../../_services/wfm/wfm.service';
import {ErrorService} from '../../_services/error/error.service';
import {WebSocketService} from '../../_services/web-socket/web-socket.service';

@Component({
  selector: 'app-root',
  templateUrl: './root.component.html',
  styleUrls: ['./root.component.scss']
})
export class RootComponent implements OnInit, OnDestroy {
  UserMenuTrigger: boolean;

  @ViewChild(MatMenu, {static: false}) UserMenu: MatMenu;

  constructor(public app: AppService, private wfm: WfmService, private error: ErrorService, public ws: WebSocketService) {
    this.error.init();
  }

  @ViewChild('wrapper', {static: false}) set Wrapper(wrapper: MatDrawerContainer) {
    this.app.wrapper = wrapper;
  }


  ngOnInit(): void {
  }

  navigation(path: string, menuActive: string, menuActiveItem: string) {
    if (this.wfm.ProcessConfigure && !this.wfm.ProcessConfigure['Saved'] && !this.wfm.ProcessConfigure.Locked) {
      const dialog = this.app.dialogue('SubmitWarn', 'new_releases',
        'Have unsaved changes, go away?', null, null, {Submit: 'Go away'});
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
  }

  ngOnDestroy() {
    this.app.MenuActive = null;
    this.app.MenuActiveItem = null;
  }
}
