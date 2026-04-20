import {AfterContentChecked, ChangeDetectorRef, Component} from '@angular/core';
import packageInfo from '../../package.json';
import {AppService} from './_services/app/app.service';
import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterContentChecked {
  title = 'BroAdmin';
  version = packageInfo.version;

  constructor(private changeDetector: ChangeDetectorRef, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer, public app: AppService) {
    // this.matIconRegistry.addSvgIcon(
    //   `add_eco`,
    //   this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/add_eco.svg')
    // );
    // this.matIconRegistry.addSvgIcon(
    //   `chargebacks`,
    //   this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/Chargebacks.svg')
    // );
    this.matIconRegistry.addSvgIcon(
      `show_table`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/show_table.svg')
    );
    this.matIconRegistry.addSvgIcon(
      `hide_table`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/hide_table.svg')
    );
    this.matIconRegistry.addSvgIcon(
      `remove_table`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/remove_table.svg')
    );
    this.matIconRegistry.addSvgIcon(
      `attach_file`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/Attach.svg')
    );
    this.matIconRegistry.addSvgIcon(
      `greater`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/greater.svg')
    );
    this.matIconRegistry.addSvgIcon(
      `greater_and_equal`,
      this.domSanitizer.bypassSecurityTrustResourceUrl('assets/icons/greater_and_equal.svg')
    );
  }

  ngAfterContentChecked(): void {
    this.changeDetector.detectChanges();
  }
}
