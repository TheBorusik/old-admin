
import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {CrudService} from "../../../../../_services/crud/crud.service";
import {FormBuilder, FormGroup} from "@angular/forms";
import {AdminAreaService} from "../../../../../_services/admin-area/admin-area.service";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";

interface RelatedData {
  Merchants: Array<{ Id: number, Name: string }>,
  Operations: Array<{ Name: string }>,
  PaymentSystems: Array<{ Name: string }>,
  GateTypes: Array<{ Name: string }>,
  ChannelTypes: Array<{ Name: string }>,
  Currencies: Array<{ Code: string, Currency: string }>,
  Countries: Array<{ Alpha3: string, Name: string }>,
  FeeTypes: Array<{ Name: string }>,
}

interface AddUpdateFeeDialogData {
  Id: number;
  Name: string;
  Formula: string;
  BeginDate: string;
  EndDate: string;
  MercId?: number,
  Operation: string,
  PaymentSystem: string,
  Gate: string,
  Channel: string,
  Currency: string,
  Country: string,
  RateData: []
}

@Component({
  selector: 'app-add-update-dialog',
  templateUrl: './add-update-dialog.component.html',
  styleUrls: ['./add-update-dialog.component.scss']
})
export class AddUpdateDialogComponent implements OnInit {

  Form: FormGroup;

  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddUpdateDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddUpdateFeeDialogData) {

    this.Form = this.formBuilder.group({
      Merchants: [],
      Operations: [],
      PaymentSystems: [],
      GateTypes: [],
      ChannelTypes: [],
      Currencies: [],
      Countries: [],
      FeeTypes: [],
      Rate: this.formBuilder.group({
        BeginDate: [ ],
        EndDate: [],
      }),
      RateData: this.formBuilder.array([])
    })

    this.pending = true;
  }

  ngOnInit(): void {
    this.admin.getCommonFeeRelatedData().then(relatedData => {
      this.RelatedData = relatedData;
    }).finally(() => this.pending = false);
  }

  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        FeeTypes, Rate, RateData
      } = this.Form.value;

      const data = {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes, FeeTypes,
        Rate: {...Rate, Data: RateData}
      };

      this.admin.createRates(data)
        .then(result => {
          this.dialogRef.close(result.Rates);
        })
        .catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        })
        .finally(() => this.pending = false);
    }
  }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string) {
    const list = this.Form.get(control).value;
    this.removeFirst(list, value);
    this.Form.controls[control].setValue(list);
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

}
