import {Component, Inject, OnInit} from '@angular/core';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {AppService} from '../../../../../_services/app/app.service';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';

interface AddSettingsDialogData {
  MercId: number;
  AuthId: number;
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
  selector: 'app-add-settings-dialog',
  templateUrl: './add-settings-dialog.component.html',
  styleUrls: ['./add-settings-dialog.component.scss']
})
export class AddSettingsDialogComponent implements OnInit {

  Settings: FormGroup;
  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddSettingsDialogComponent>,
              public app: AppService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddSettingsDialogData) {

    this.Settings = this.formBuilder.group({
      AuthId: [this.data.AuthId, Validators.required],
      PaymentSystems: new FormControl([], Validators.required),
      OperationTypes: new FormControl([], Validators.required),
      TerminalAccesses: new FormControl([], Validators.required),
      ChannelTypes: new FormControl([], Validators.required),
      FeeName: ['TOTALFEE', Validators.required],
      Rate: ['', Validators.required],
      FixRate: [''],
      FixSum: [''],
      MaxSum: [''],
      MinSum: ['']
    });
    this.pending = true;
  }

  ngOnInit(): void {
    this.Settings.get('FeeName').disable();
    this.admin.getSettingRelatedData(this.data.MercId).then(relatedData => {
      this.RelatedData = relatedData;
    }).finally(() => this.pending = false);
  }

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  onChipRemove(value: any, control: string) {
    const list = this.Settings.get(control).value;
    this.removeFirst(list, value);
    this.Settings.controls[control].setValue(list);
  }

  onSubmit(): void {
    if (this.Settings.valid) {
      this.pending = true;
      const {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        Rate, FixRate, FixSum, MaxSum, MinSum
      } = this.Settings.value;

      const data = {
        AuthId, PaymentSystems, OperationTypes, TerminalAccesses, ChannelTypes,
        Rates: [{
          DateBegin: new Date().toJSON(),
          Processor: 'Rate.Factory.Core.Implementation.PercentRateRubleAmount, Rate.Factory.Core',
          FeeName: this.Settings.get('FeeName').value,
          Context: {Rate: Number(Rate), FixRate: Number(FixRate), FixSum: Number(FixSum), MaxSum: Number(MaxSum), MinSum: Number(MinSum)}
        }]
      };

      this.admin.createSettings(data)
        .then(result => {
          this.dialogRef.close(result.Settings);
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
