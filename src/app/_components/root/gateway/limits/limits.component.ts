import {AfterViewInit, Component, OnInit} from '@angular/core';
import {AppService} from "../../../../_services/app/app.service";
import {AdminAreaService, Merchant} from "../../../../_services/admin-area/admin-area.service";
import {MatDialog} from "@angular/material/dialog";
import {CrudModel} from "../../../../_services/crud/crud.service";
import {AddUpdateDeleteDialogComponent} from "../../crud/generic-editor/add-update-delete-dialog/add-update-delete-dialog.component";
import {AddLimitDialogComponent} from "./add-limit-dialog/add-limit-dialog.component";

interface Indicator {
  Id?: number,
  MercId: number,
  OperTpe?: string
  Terminal?: number,
  Gate?: string,
  PaymentSystem?: string,
  Channel?: string,
  Currency?: string,
  CardNumber?: string
  Limit?: Limit;
}

interface Limit {
  Id: number,
  IndicatorId: number,
  Type: string,
  Days: number,
  InitDate: Date
  PeriodStart: Date,
  PeriodEnd: Date,
  CurrentAmount: number,
  MaxAmount: number
}


@Component({
  selector: 'app-limits',
  templateUrl: './limits.component.html',
  styleUrls: ['./limits.component.scss']
})
export class LimitsComponent implements OnInit, AfterViewInit {

  indicators: Indicator[];
  loading: boolean;
  merchants: Merchant[];

  columnsToDisplay = ['OperTpe', 'Terminal', 'Gate', 'PaymentSystem', 'Channel', 'Currency', 'CardNumber', 'Type', 'Days', 'InitDate', 'MaxAmount'];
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
        this.indicators = result.Limits;
      }).catch(e => console.log(e))
      .finally(() => this.loading = false);

  }

  getIndicator(merchant: Merchant): Indicator[] {
    return this.indicators?.filter(x => x.MercId == merchant.Id) ?? [];
  }

  showDialog(merchant: Merchant): void {
    const dialogRef = this.dialog.open(AddLimitDialogComponent, {
      width: '40%',
      panelClass: 'dialog',
      data: {
        merchant
      }
    });

    dialogRef.afterClosed().subscribe(_ => {
      this.loadMerchants();
    });
  }

  addLimit(merchant: Merchant) {

  }

}
