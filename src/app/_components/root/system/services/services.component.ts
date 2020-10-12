import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../_services/adminArea/admin-area.service';

@Component({
  selector: 'app-services',
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss']
})
export class ServicesComponent implements OnInit {

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'services';
  }

  ngOnInit(): void {
  }

}
