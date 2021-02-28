import {Component} from '@angular/core';
import {version} from 'package.json';
import {AppService} from './_services/app/app.service';
import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';
import {ErrorService} from './_services/error/error.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'BroAdmin';
  version = version;

  constructor(private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer, public app: AppService, private error: ErrorService) {
    this.error.init();
    this.matIconRegistry.addSvgIcon(
      `add_eco`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/add_eco.svg')
    );
  }

}
