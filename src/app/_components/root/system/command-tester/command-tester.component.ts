import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService} from '../../../../_services/admin-area/admin-area.service';

@Component({
  selector: 'app-command-tester',
  templateUrl: './command-tester.component.html',
  styleUrls: ['./command-tester.component.scss']
})
export class CommandTesterComponent implements OnInit {

  constructor(public app: AppService, public adminArea: AdminAreaService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'tester';
  }

  ngOnInit(): void {
  }

}
