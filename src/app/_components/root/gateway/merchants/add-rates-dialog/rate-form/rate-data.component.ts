import {Component, Input, OnInit} from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';


@Component({
  selector: 'rate-data',
  templateUrl: './rate-data.component.html',
  styleUrls: ['./rate-data.component.scss']
})
export class RateDataComponent implements OnInit {
  @Input() formData: FormGroup;
  @Input() currencies: any;

  constructor(private formBuilder: FormBuilder) {
  }

  ngOnInit(): void {
    const control = this.getRateData();
    if (control.length == 0) {
      this.addFeeRatesData(null, null, null, null, 0, null, '<');
    } else {
      const rateDatas = control.value;
      control.clear();
      for (const rate of rateDatas) {
        this.addFeeRatesData(rate.Rate, this.toNumber(rate.Min), this.toNumber(rate.Max), this.toNumber(rate.Fix), rate.LeftAmount ? rate.LeftAmount : 0, rate.RightAmount, rate.LeftOperator, rate.RightOperator);
      }
    }
  }

  addFeeRatesData(Rate?, Min?, Max?, Fix?, LeftAmount?, RightAmount?, LeftOperator?, RightOperator = '<=') {
    const currentRate = this.formBuilder.group({
      Rate: [Rate, Validators.required],
      Min: [Min],
      Max: [Max],
      Fix: [Fix],
      LeftAmount: [LeftAmount],
      RightAmount: [RightAmount],
      LeftOperator: [LeftOperator],
      RightOperator: [RightOperator]
    });

    const index = this.getRateData().length;
    currentRate.get('Rate').valueChanges.subscribe((value: string) => {
      currentRate.get('Rate').setValue(value.replace(',', '.'), {emitEvent: false});
    });
    currentRate.get('RightAmount').valueChanges.subscribe(value => this.rightAmountChanged(index, value));
    currentRate.get('RightOperator').valueChanges.subscribe(value => this.rightOperatorChanged(index, value));
    currentRate.get('RightAmount').validator = () => this.rightAmountValidation(currentRate);

    this.getRateData().push(currentRate);
  }

  getRateData = () => this.formData.controls['RateData'] as FormArray;

  rightAmountValidation(control: AbstractControl) {
    const leftAmount = control.get('LeftAmount').value;
    const rightAmount = control.get('RightAmount').value;
    return rightAmount && rightAmount <= leftAmount ? {'invalid': `Must be more ${leftAmount}`} : null;
  }

  rightAmountChanged(index: number, amount: any) {
    const currentRate = this.getRateData().at(index);
    const nextRate = this.getRateData().at(index + 1);
    if (amount) {
      if (nextRate) {
        nextRate.get('LeftAmount').setValue(amount);
      } else {
        this.addFeeRatesData(null, null, null, null, amount, null, currentRate.get('RightOperator').value == '<' ? '<=' : '<');
      }
    } else {
      for (let i = this.getRateData().length; i > index; i--) {
        this.getRateData().removeAt(i);
      }
    }
  }

  rightOperatorChanged(index: number, value: string) {
    this.getRateData().at(index + 1)?.get('LeftOperator').setValue(value == '<' ? '<=' : '<');
  }

  private toNumber = (value) => value ? value : null;

}

