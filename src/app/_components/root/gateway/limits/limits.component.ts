import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AppService} from '../../../../_services/app/app.service';
import {AdminAreaService, Indicator, Merchant} from '../../../../_services/admin-area/admin-area.service';
import {MatDialog} from '@angular/material/dialog';
import {AddLimitDialogComponent} from './add-limit-dialog/add-limit-dialog.component';


@Component({
  selector: 'app-limits',
  templateUrl: './limits.component.html',
  styleUrls: ['./limits.component.scss']
})
export class LimitsComponent implements OnInit, AfterViewInit {

  indicators: Indicator[];
  loading: boolean;
  merchants: Merchant[];

  columnsToDisplay = ['OperType', 'Terminal', 'Gate', 'PaymentSystem', 'Channel', 'Currency', 'CardNumber', 'Type', 'Days', 'InitDate', 'MaxAmount', 'Action'];
  expandedElement: Indicator | null;

  constructor(public app: AppService, public admin: AdminAreaService, public dialog: MatDialog) {
    this.app.MenuActive = 'gateway';
    this.app.MenuActiveItem = 'limits';
    this.loading = false;
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {

    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.loadMerchants();
        clearInterval(interval);
      }
    }, 100);
  }

  loadMerchants() {
    this.loading = true;
    this.merchants = [];
    this.admin.getMerchants()
      .then(merchants => {
        this.merchants = merchants;
      })
      .catch(e => console.log(e))
      .finally(() => this.loading = false);

    this.loading = true;
    this.admin.getAllLimits()
      .then(result => {
        this.indicators = result;
      }).catch(e => console.log(e))
      .finally(() => this.loading = false);

  }

  getIndicator(merchant: Merchant): Indicator[] {
    return this.indicators?.filter(x => x.MercId == merchant.Id) ?? [];
  }

  showDialog(merchant: Merchant, indicator: Indicator): void {
    const dialogRef = this.dialog.open(AddLimitDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {
        merchant,
        indicator
      }
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.loadMerchants();
    });
  }

  changeActivity(model: Indicator) {
    this.admin.limitChangeActivity(model.Id)
      .then(result => {
        let indicator: Indicator = this.indicators?.find(x => x.Id == model.Id);
        indicator.Enabled = result.Enabled;
      })
      .catch(reject => {
        this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
      });
  }

  delete(model) {
    console.log(model)
  }


  addLimit(merchant: Merchant) {
    console.log(merchant)
  }

}
