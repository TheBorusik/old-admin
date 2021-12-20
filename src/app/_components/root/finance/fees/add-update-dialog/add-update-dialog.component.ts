import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {
  AdminAreaService,
  FeeCondition, FeeGroup,
  FeeRate,
} from '../../../../../_services/admin-area/admin-area.service';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';

interface RelatedData {
  CardBrands: Array<{ Name: string }>,
  CardTypes: Array<{ Name: string }>,
  CardCategories: Array<{ Name: string }>,
  CardCountries: Array<{ Alpha3: string, Name: string }>,
  CardBanks: Array<{ Name: string }>,
  CardBins: Array<{ Name: string }>
}

interface AddUpdateFeeDialogData {
  action: 'ADD' | 'UPDATE',
  feeRate: FeeRate,
  feeGroup: FeeGroup
}

@Component({
  selector: 'app-add-update-dialog',
  templateUrl: './add-update-dialog.component.html',
  styleUrls: ['./add-update-dialog.component.scss']
})
export class AddUpdateDialogComponent implements OnInit {

  Form: FormGroup;
  multiple: boolean = true;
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
      Rate: [data.feeRate?.Rate, Validators.required],
      Min: [data.feeRate?.Min],
      Max: [data.feeRate?.Max],
      Fix: [data.feeRate?.Fix],
      RoundingMode: [data.feeRate?.RoundingMode ?? 'Round', Validators.required],
      RoundingDigit: [data.feeRate?.RoundingDigit ?? 2, Validators.required],
      Comment: [],
      EndDate: [data.feeRate?.Conditions.find(x => x.PropName == 'EndDate')?.Value],
      LeftAmount: [],
      LeftOperator: ['<='],
      RightAmount: [],
      RightOperator: ['<='],
      CardBrand: [],
      CardBrandOperator: ['any'],
      CardType: [],
      CardTypeOperator: ['any'],
      CardCategory: [],
      CardCategoryOperator: ['any'],
      CardCountry: [],
      CardCountryOperator: ['any'],
      CardBank: [],
      CardBankOperator: ['any'],
      CardBin: [],
      CardBinOperator: ['any'],
    });

    this.pending = true;

    this.Form.valueChanges.subscribe(value => {
      console.log(value);
    })
  }

  ngOnInit(): void {
    this.admin.getFeeRatesRelatedData().then((relatedData: RelatedData) => {
      this.RelatedData = relatedData;

      if (this.data.feeRate && this.data.feeRate.Conditions) {
        let conditions = this.data.feeRate.Conditions;
        const cardBrand = conditions.find(x => x.PropName == 'CardBrand');
        const cardType = conditions.find(x => x.PropName == 'CardType');
        const cardCategory = conditions.find(x => x.PropName == 'CardCategory');
        const cardCountry = conditions.find(x => x.PropName == 'CardCountry');
        const cardBank = conditions.find(x => x.PropName == 'CardBank');
        const cardBin = conditions.find(x => x.PropName == 'CardBin');
        this.Form.patchValue({
          LeftAmount: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'))?.Value,
          LeftOperator: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'))?.Operator ?? '<=',
          RightAmount: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'))?.Value,
          RightOperator: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'))?.Operator ?? '<=',
          CardBrand: relatedData.CardBrands.filter(x => cardBrand?.Value.some(y => y == x.Name)),
          CardBrandOperator: cardBrand?.Operator ?? 'any',
          CardType: relatedData.CardBrands.filter(x => cardType?.Value.some(y => y == x.Name)),
          CardTypeOperator: cardType?.Operator ?? 'any',
          CardCategory: relatedData.CardBrands.filter(x => cardCategory?.Value.some(y => y == x.Name)),
          CardCategoryOperator: cardCategory?.Operator ?? 'any',
          CardCountry: relatedData.CardCountries.filter(x => cardCountry?.Value.some(y => y == x.Alpha3)),
          CardCountryOperator: cardCountry?.Operator ?? 'any',
          CardBank: relatedData.CardBrands.filter(x => cardBank?.Value.some(y => y == x.Name)),
          CardBankOperator: cardBank?.Operator ?? 'any',
          CardBin: relatedData.CardBrands.filter(x => cardBin?.Value.some(y => y == x.Name)),
          CardBinOperator: cardBin?.Operator ?? 'any',
        });
      }

    }).finally(() => {
      this.pending = false;
    });
  }


  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        Rate,
        Min,
        Max,
        Fix,
        RoundingMode,
        EndDate,
        RoundingDigit,
        LeftAmount,
        LeftOperator,
        RightAmount,
        RightOperator,
        CardBrand,
        CardBrandOperator,
        CardCountry,
        CardCountryOperator,
      } = this.Form.value;

      let conditions: FeeCondition[] = [];

      if (EndDate) {
        conditions.push({PropName: 'EndDate', Operator: 'earlier', Value: EndDate})
      }
      if (LeftAmount) {
        conditions.push({PropName: 'Amount', Operator: LeftOperator == "<" ? 'more' : 'moreEqual', Value: LeftAmount})
      }
      if (RightAmount) {
        conditions.push({PropName: 'Amount', Operator: RightOperator == "<" ? 'less' : 'lessEqual', Value: RightAmount})
      }
      if (CardBrand?.length > 0) {
        conditions.push({PropName: 'CardBrand', Operator: CardBrandOperator, Value: CardBrand.map(x => x.Name)})
      }
      if (CardCountry?.length > 0) {
        conditions.push({PropName: 'CardCountry', Operator: CardCountryOperator, Value: CardCountry.map(x => x.Alpha3)})
      }

      if (this.data.action == 'ADD') {
        this.admin.createFeeRate({
          FeeGroupId: this.data.feeGroup.Id,
          Rate, Min, Max, Fix, RoundingDigit, RoundingMode,
          Conditions: conditions
        })
          .then(result => this.dialogRef.close(result.FeeRate))
          .catch(this.sayError)
          .finally(() => this.pending = false);
      }

      if (this.data.action == 'UPDATE') {
        this.admin.updateFeeRate({
          FeeGroupId: this.data.feeGroup.Id,
          FeeRateId: this.data.feeRate.Id,
          Rate, Min, Max, Fix, RoundingDigit, RoundingMode,
          Conditions: conditions
        })
          .then(result => this.dialogRef.close(result.FeeRate))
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

  hasValue = (control: string) => {
    const value = this.Form.get(control).value;
    return value == null || value.length == 0;
  }

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

}
