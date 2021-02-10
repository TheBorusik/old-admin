import {Component} from '@angular/core';
import {version} from 'package.json';
import {AppService} from './_services/app/app.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'BroAdmin';
  version = version;

  constructor(public app: AppService) {
  }

}
