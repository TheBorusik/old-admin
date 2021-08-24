// noinspection ES6UnusedImports

import {Component, Inject, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';

interface AddRatesDialogData {
  MercId: number;
  AuthId: number;
  Settings: Setting[];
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
  Currencies: Array<{ Currency: string, Code: string }>;
}

interface Setting {
  'TerminalAccessId': number,
  'Mps': string,
  'Gate': string,
  'Channel': string,
  'OperType': string
  'Currency': string,
}


@Component({
  selector: 'app-add-rates-dialog',
  templateUrl: './add-rates-dialog.component.html',
  styleUrls: ['./add-rates-dialog.component.scss']
})
export class AddRatesDialogComponent implements OnInit {

  Form = this.formBuilder.group({
    PaymentSystems: this.formBuilder.control([], Validators.required),
    OperationTypes: this.formBuilder.control([], Validators.required),
    TerminalAccesses: this.formBuilder.control([], Validators.required),
    ChannelTypes: this.formBuilder.control([], Validators.required),
    FeeTypes: this.formBuilder.control([], Validators.required),
    Rate: this.formBuilder.group({
      BeginDate: this.formBuilder.control(new Date()),
      EndDate: this.formBuilder.control(null),
      Currency: this.formBuilder.control(null),
    }),
    RateData: this.formBuilder.array([], Validators.required)
  });

  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddRatesDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddRatesDialogData,) {
    this.pending = true;
  }

  ngOnInit(): void {
    this.admin.getSettingRelatedData(this.data.MercId).then(relatedData => {
      let paymentSystems = [...new Set(this.data.Settings.map(x => x.Mps))];
      let operationTypes = [...new Set(this.data.Settings.map(x => x.OperType))];
      let channelTypes = [...new Set(this.data.Settings.map(x => x.Channel))];
      let terminalAccesses = [...new Set(this.data.Settings.reduce((arr, setting) => {
        let terminal = relatedData.TerminalAccesses.find(t => t.TerminalAccessId == setting.TerminalAccessId);
        if (terminal) {
          arr.push(terminal);
        }
        return arr;
      }, []))];

      this.RelatedData = {
        FeeTypes: relatedData.FeeTypes,
        PaymentSystems: paymentSystems,
        ChannelTypes: channelTypes,
        OperationTypes: operationTypes,
        TerminalAccesses: terminalAccesses,
        Currencies: relatedData.Currencies
      };

    }).finally(() => this.pending = false);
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

  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        FeeTypes, Rate, RateData
      } = this.Form.value;

      const data = {
        MercId: this.data.MercId,
        AuthId: this.data.AuthId,
        PaymentSystems,
        OperationTypes,
        TerminalAccesses,
        ChannelTypes,
        FeeTypes,
        Rate: {...Rate, Data: RateData}
      };

      this.admin.createIndividualRates(data)
        .then(result => {
          this.dialogRef.close(result.Fees);
        })
        .catch(reject => {
          this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
        })
        .finally(() => this.pending = false);
    }
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

}
