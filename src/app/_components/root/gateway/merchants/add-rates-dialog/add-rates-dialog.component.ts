import {Component, Inject, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';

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
}

interface Setting {
  TerminalAccessId: number;
  Mps: string;
  Gate: string;
  Channel: string;
  OperType: string;
  Currency: string;
}


@Component({
  selector: 'app-add-rates-dialog',
  templateUrl: './add-rates-dialog.component.html',
  styleUrls: ['./add-rates-dialog.component.scss']
})
export class AddRatesDialogComponent implements OnInit {

  Settings: FormGroup;
  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddRatesDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddRatesDialogData) {

    this.Settings = this.formBuilder.group({
      AuthId: [this.data.AuthId, Validators.required],
      PaymentSystems: new FormControl([], Validators.required),
      OperationTypes: new FormControl([], Validators.required),
      TerminalAccesses: new FormControl([], Validators.required),
      ChannelTypes: new FormControl([], Validators.required),
      FeeTypes: new FormControl([], Validators.required),
      Rate: ['', Validators.required],
      FixRate: [''],
      FixSum: [''],
      MaxSum: [''],
      MinSum: ['']
    });
    this.pending = false;
  }

  ngOnInit(): void {
    this.crud.getModelData({ServiceType: 'FeeTypes'} as any).then(feeTypes => {
      this.admin.getSettingRelatedData(this.data.MercId).then(relatedData => {
        const paymentSystems = [...new Set(this.data.Settings.map(x => x.Mps))];
        const operationTypes = [...new Set(this.data.Settings.map(x => x.OperType))];
        const channelTypes = [...new Set(this.data.Settings.map(x => x.Channel))];
        const terminalAccesses = [...new Set(this.data.Settings.reduce((arr, setting) => {
          const terminal = relatedData.TerminalAccesses.find(t => t.TerminalAccessId === setting.TerminalAccessId);
          if (terminal) {
            arr.push(terminal);
          }
          return arr;
        }, []))];

        this.RelatedData = {
          FeeTypes: feeTypes,
          PaymentSystems: paymentSystems,
          ChannelTypes: channelTypes,
          OperationTypes: operationTypes,
          TerminalAccesses: terminalAccesses
        };
      });
    });
  }

  onChipRemove(value: any, control: string): void {
    const list = this.Settings.get(control).value;
    this.removeFirst(list, value);
    this.Settings.controls[control].setValue(list);
  }

  onSubmit(): void {
    if (this.Settings.valid) {
      this.pending = true;
      const {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        FeeTypes, Rate, FixRate, FixSum, MaxSum, MinSum
      } = this.Settings.value;

      const data = {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes, FeeTypes,
        Rates: [{
          DateBegin: new Date().toJSON(),
          Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
          Context: {Rate, FixRate, FixSum, MaxSum, MinSum}
        }]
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

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  }
}
