import {AfterViewInit, Component, Input, OnInit} from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";


@Component({
  selector: 'rate-data',
  templateUrl: './rate-data.component.html',
  styleUrls: ['./rate-data.component.scss']
})
export class RateDataComponent implements OnInit, AfterViewInit {
  @Input() formData: FormGroup;

  constructor(private formBuilder: FormBuilder) {
  }

  ngAfterViewInit() {
    const control = this.getRateData();
    if (control.length == 0) {
      this.addFeeRatesData(null, null, null, 0, null, '<');
    } else {
      const rateDatas = control.value;
      control.clear();
      for (const rate of rateDatas) {
        this.addFeeRatesData(rate.Rate, rate.Min, rate.Max, rate.LeftAmount  ? rate.LeftAmount : 0, rate.RightAmount, rate.LeftOperator, rate.RightOperator)
      }
    }
  }

  ngOnInit(): void {

  }

  addFeeRatesData(Rate?, Min?, Max?, LeftAmount?, RightAmount?, LeftOperator?, RightOperator = "<=") {
    const currentRate = this.formBuilder.group({
      Rate: this.formBuilder.control(Rate, Validators.required),
      Min: this.formBuilder.control(Min),
      Max: this.formBuilder.control(Max),
      LeftAmount: this.formBuilder.control(LeftAmount),
      RightAmount: this.formBuilder.control(RightAmount),
      LeftOperator: this.formBuilder.control(LeftOperator),
      RightOperator: this.formBuilder.control(RightOperator)
    });

    const index = this.getRateData().length;
    currentRate.get('RightAmount').valueChanges.subscribe(value => this.rightAmountChanged(index, value));
    currentRate.get('RightOperator').valueChanges.subscribe(value => this.rightOperatorChanged(index, value))
    currentRate.get('RightAmount').validator = () => this.rightAmountValidation(currentRate);

    this.getRateData().push(currentRate)
  }

  getRateData = () => this.formData.controls['RateData'] as FormArray

  rightAmountValidation(control: AbstractControl) {
    const leftAmount = control.get('LeftAmount').value;
    const rightAmount = control.get('RightAmount').value
    return rightAmount && rightAmount <= leftAmount ? {'invalid': `Must be more ${leftAmount}`} : null;
  }

  rightAmountChanged(index: number, amount: any) {
    const currentRate = this.getRateData().at(index);
    const nextRate = this.getRateData().at(index + 1);
    if (amount) {
      if (nextRate) {
        nextRate.get('LeftAmount').setValue(amount);
      } else {
        this.addFeeRatesData(null, null, null, amount, null, currentRate.get('RightOperator').value == '<' ? '<=' : '<')
      }
    } else {
      for (let i = this.getRateData().length; i > index; i--) {
        this.getRateData().removeAt(i);
      }
    }
  }

  rightOperatorChanged(index: number, value: string) {
    this.getRateData().at(index + 1)?.get('LeftOperator').setValue(value == "<" ? "<=" : "<")
  }

}
