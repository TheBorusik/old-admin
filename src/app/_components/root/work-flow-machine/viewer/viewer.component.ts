import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../_services/adminArea/admin-area.service';

@Component({
  selector: 'app-viewer',
  templateUrl: './viewer.component.html',
  styleUrls: ['./viewer.component.scss']
})
export class ViewerComponent implements OnInit {

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'wfm';
    this.app.MenuActiveItem = 'viewer';
  }

  ngOnInit(): void {
  }

}
