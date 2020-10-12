import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../_services/adminArea/admin-area.service';

@Component({
  selector: 'app-errors',
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.scss']
})
export class ErrorsComponent implements OnInit {

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'errors';
  }

  ngOnInit(): void {
  }

}
