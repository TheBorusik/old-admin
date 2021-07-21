import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {AdminAreaService, Merchant} from "../../../../../_services/admin-area/admin-area.service";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {AppService} from "../../../../../_services/app/app.service";

export interface AddLimitDialogData {
  merchant: Merchant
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
      PaymentSystems: new FormControl(''),
      OperationTypes: new FormControl(''),
      TerminalAccesses: new FormControl({}),
      ChannelTypes: new FormControl(''),
      // FeeTypes: new FormControl([]),
      Type: ['', Validators.required],
      Days: ['', Validators.required],
      InitDate: ['', Validators.required],
      MaxAmount: ['', Validators.required]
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
        OperTpe: OperationTypes,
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
    }).finally(() => this.pending = false);
  }

}
