import {Component, OnInit} from '@angular/core';
import {AppService} from '../../../_services/app/app.service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss']
})
export class WelcomeComponent implements OnInit {

  constructor(public app: AppService) {
  }

  ngOnInit(): void {
  }

}
