import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-payment-routes',
  templateUrl: './payment-routes.component.html',
  styleUrls: ['./payment-routes.component.scss']
})
export class PaymentRoutesComponent implements OnInit, AfterViewInit {

  constructor(public app: AppService) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'routes';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/gateway/routes');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        //
        clearInterval(interval);
      }
    }, 100);
  }

}
