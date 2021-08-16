// noinspection ES6UnusedImports

import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {MatIconRegistry} from "@angular/material/icon";
import {DomSanitizer} from "@angular/platform-browser";

export const greater = `
<svg xmlns="http://www.w3.org/2000/svg"  aria-hidden="true" role="img" width="24" height="24" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24">
  <g transform="rotate(180 12 12) translate(0 24) scale(1 -1)">
    <path d="M6.5 17.5l8.25-5.5L6.5 6.5l1-1.5L18 12L7.5 19z" fill-rule="evenodd" fill="currentColor"/>
  </g>
</svg>
`;

export const greaterAndEqual = `
<svg xmlns="http://www.w3.org/2000/svg"  aria-hidden="true" role="img" width="24" height="24" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24">
  <g transform="rotate(180 12 12) translate(0 24) scale(1 -1)">
    <path d="M6.5 15.5l8.25-5.5L6.5 4.5l1-1.5L18 10L7.5 17z" fill-rule="evenodd" fill="currentColor"/>
    <path d="M18 20.998H6v-2h12z" fill="currentColor"/>
  </g>
</svg>
`;


@Component({
  selector: 'rate-data',
  templateUrl: './rate-data.component.html',
  styleUrls: ['./rate-data.component.scss']
})
export class RateDataComponent implements OnInit {
  @Input() formData: FormGroup;

  constructor(private formBuilder: FormBuilder, iconRegistry: MatIconRegistry, private sanitizer: DomSanitizer) {
    iconRegistry.addSvgIconLiteral('greater-arrow', sanitizer.bypassSecurityTrustHtml(greater));
    iconRegistry.addSvgIconLiteral('greater-and-equal-arrow', sanitizer.bypassSecurityTrustHtml(greaterAndEqual));
  }

  ngOnInit(): void {
    this.addFeeRatesData(null, null, null, 0, null, '<');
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
    return rightAmount && rightAmount <= leftAmount ? {'invalid': `Должно быть больше ${leftAmount}`} : null;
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
