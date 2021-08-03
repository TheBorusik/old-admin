import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AdminAreaService, Merchant} from "../../../../../_services/admin-area/admin-area.service";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {AppService} from "../../../../../_services/app/app.service";
import {Indicator} from "../limits.component";

export interface AddLimitDialogData {
  merchant: Merchant,
  indicator?: Indicator
}

interface TerminalAccess {
  TerminalAccessId: number;
  TerminalId: number;
  Account: string;
  Currency: string;
  Gate: string;
  AccessName: string;
  TerminalName: string;
}

interface RelatedData {
  PaymentSystems: string[];
  OperationTypes: string[];
  TerminalAccesses: TerminalAccess[];
  ChannelTypes: string[];
  FeeTypes: string[];
}

@Component({
  selector: 'app-add-limit-dialog',
  templateUrl: './add-limit-dialog.component.html',
  styleUrls: ['./add-limit-dialog.component.scss']
})
export class AddLimitDialogComponent implements OnInit {

  pending: boolean;
  LimitData: FormGroup;
  RelatedData: RelatedData;

  constructor(public dialogRef: MatDialogRef<AddLimitDialogComponent>,
              @Inject(MAT_DIALOG_DATA) public data: AddLimitDialogData,
              public admin: AdminAreaService,
              private formBuilder: FormBuilder,
              public app: AppService) {
    this.pending = false;

    this.LimitData = this.formBuilder.group({
      PaymentSystems: new FormControl(data.indicator?.PaymentSystem),
      OperationTypes: new FormControl(data.indicator?.OperType),
      TerminalAccesses: new FormControl({ }),
      ChannelTypes: new FormControl(data.indicator?.Channel),
      // FeeTypes: new FormControl([]),
      Type: [data.indicator?.Limit?.Type, Validators.required],
      Days: [data.indicator?.Limit?.Days, Validators.required],
      InitDate: [data.indicator?.Limit?.InitDate, Validators.required],
      MaxAmount: [data.indicator?.Limit?.MaxAmount, Validators.required]
    });
  }

  onSubmit() {
    if (this.LimitData.valid) {
      this.pending = true;

      const {
        PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        Type, Days, InitDate, MaxAmount
      } = this.LimitData.value;

      let operation = {
        MercId: this.data.merchant.Id,
        OperType: OperationTypes,
        Terminal: TerminalAccesses.TerminalAccessId,
        // Gate: TerminalAccesses.Gate,
        PaymentSystem: PaymentSystems,
        Channel: ChannelTypes,
        // Currency: "String",
        // CardNumber: "String"
      }

      let limit = {Type, Days, InitDate, MaxAmount}

      this.admin.addLimit(operation, limit)
        .then(result => {
          this.dialogRef.close(result.Limit);
        })
        .catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        })
        .finally(() => this.pending = false);
    }
  }

  ngOnInit(): void {
    this.LimitData.controls['Type'].setValue('DayCount')
    this.admin.getSettingRelatedData(this.data.merchant.Id).then(relatedData => {
      this.RelatedData = relatedData;
      let terminal = relatedData.TerminalAccesses.find(x=>x.TerminalAccessId == this.data.indicator.Terminal);
      this.LimitData.controls['TerminalAccesses'].setValue(terminal);
    }).finally(() => this.pending = false);
  }

}
