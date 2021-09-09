import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AdminAreaService, RateData} from '../../../../../_services/admin-area/admin-area.service';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';

interface RelatedData {
  Merchants: Array<{ Id: number, Name: string, Auths: Array<{ Id: number, Name: string }> }>,
  Operations: Array<{ Name: string }>,
  PaymentSystems: Array<{ Name: string }>,
  GateTypes: Array<{ Name: string }>,
  ChannelTypes: Array<{ Name: string }>,
  Currencies: Array<{ Code: string, Currency: string }>,
  Countries: Array<{ Alpha3: string, Name: string }>,
  FeeTypes: Array<{ Name: string }>,
}

interface AddUpdateFeeDialogData {
  Action: 'ADD' | 'UPDATE';
  Id: number;
  Name: string;
  Formula: string;
  BeginDate: string;
  EndDate: string;
  MercId?: number,
  AuthId?: number,
  Operation: string,
  PaymentSystem: string,
  Gate: string,
  Channel: string,
  Currency: string,
  Country: string,
  RateData: RateData[]
}

@Component({
  selector: 'app-add-update-dialog',
  templateUrl: './add-update-dialog.component.html',
  styleUrls: ['./add-update-dialog.component.scss']
})
export class AddUpdateDialogComponent implements OnInit {

  Form: FormGroup;
  multiple: boolean;
  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddUpdateDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddUpdateFeeDialogData) {
    this.multiple = data.Action == 'ADD';
    this.Form = this.formBuilder.group({
      Operations: [],
      PaymentSystems: [],
      GateTypes: [],
      ChannelTypes: [],
      Currencies: [],
      Countries: [],
      FeeTypes: [this.multiple ? [] : null, Validators.required],
      Rate: this.formBuilder.group({
        BeginDate: [this.data.BeginDate],
        EndDate: [this.data.EndDate],
        Currency: [this.data.RateData?.reduce((prev, cur) => cur.Currency ? cur : prev)?.Currency]
      }),
      RateData: this.formBuilder.array(data.RateData?.map(x => this.formBuilder.group(x)) ?? new Array<RateData>())
    });

    this.pending = true;
  }

  ngOnInit(): void {
    this.admin.getCommonFeeRelatedData().then((relatedData: RelatedData) => {
      this.RelatedData = relatedData;

      this.Form.patchValue({
        Operations: relatedData.Operations.find(x => x.Name == this.data.Operation),
        PaymentSystems: relatedData.PaymentSystems.find(x => x.Name == this.data.PaymentSystem),
        GateTypes: relatedData.GateTypes.find(x => x.Name == this.data.Gate),
        ChannelTypes: relatedData.ChannelTypes.find(x => x.Name == this.data.Channel),
        Currencies: relatedData.Currencies.find(x => x.Code == this.data.Currency),
        Countries: relatedData.Countries.find(x => x.Alpha3 == this.data.Country),
        FeeTypes: relatedData.FeeTypes.find(x => x.Name == this.data.Name),
      });
    }).finally(() => {
      this.pending = false;
    });
  }


  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        Operations, PaymentSystems, GateTypes, ChannelTypes, Currencies, Countries,
        FeeTypes, Rate, RateData
      } = this.Form.value;

      if (this.data.Action == 'ADD') {
        this.admin.createCommonRates({
          Operations,
          PaymentSystems,
          GateTypes,
          ChannelTypes,
          Currencies,
          Countries,
          FeeTypes,
          Rate: {...Rate, Data: RateData}
        })
          .then(result => this.dialogRef.close(result.Fees))
          .catch(this.sayError)
          .finally(() => this.pending = false);
      }

      if (this.data.Action == 'UPDATE') {
        this.admin.updateCommonRate({Id: this.data.Id, Rate: {...Rate, Data: RateData}})
          .then(result => this.dialogRef.close(result.Fee))
          .catch(this.sayError)
          .finally(() => this.pending = false);
      }
    }
  }

  sayError = (error) => this.app.say('warn', 'Error: ' + error, 100, null, null, 'OK');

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

  getOptionValue = (option: any, props: Array<string>) => props.map(x => option[x]).join(' : ');

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

}
