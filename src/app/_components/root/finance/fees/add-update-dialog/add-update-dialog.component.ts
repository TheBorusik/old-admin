import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {
  AdminAreaService,
  FeeCondition,
  FeeGroup,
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
  expanded: string;

  constructor(public dialogRef: MatDialogRef<AddUpdateDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddUpdateFeeDialogData) {

    this.Form = this.formBuilder.group({
      Rate: [data.feeRate?.Rate, Validators.required],
      RateMode: [data.feeRate?.RateMode ?? '%'],
      Min: [data.feeRate?.Min],
      MinMode: [data.feeRate?.MinMode ?? 'N'],
      Max: [data.feeRate?.Max],
      MaxMode: [data.feeRate?.MaxMode ?? 'N'],
      Fix: [data.feeRate?.Fix],
      FixMode: [data.feeRate?.FixMode ?? 'N'],
      RoundingMode: [data.feeRate?.RoundingMode ?? 'Round', Validators.required],
      RoundingDigit: [data.feeRate?.RoundingDigit ?? 2, Validators.required],
      Comment: [data.feeRate?.Comment],
      EndDate: [data.feeRate?.Conditions.find(x => x.PropName == 'EndDate')?.Value],
      LeftAmount: [],
      LeftOperator: ['<='],
      RightAmount: [],
      RightOperator: ['<='],
      CardBrand: [[]],
      CardBrandOperator: ['any'],
      CardType: [[]],
      CardTypeOperator: ['any'],
      CardCategory: [[]],
      CardCategoryOperator: ['any'],
      CardCountry: [[]],
      CardCountryOperator: ['any'],
      CardBank: [[]],
      CardBankOperator: ['any'],
      CardBin: [[]],
      CardBinOperator: ['any'],
    });

    this.pending = true;


    this.Form.get('Rate').validator = control => {
      if (this.Form.get('RateMode').value == '%' && control.value > 100) {
        return {custom: true}
      }
      return null
    }
    this.Form.get('RateMode').validator = control => {
      if (control.value == 'N') {
        this.Form.get('Rate').setErrors(null);
      } else if (this.Form.get('Rate').value > 100) {
        this.Form.get('Rate').setErrors({custom: true})
      }
      return null
    }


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

        const patch = {
          LeftAmount: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'))?.Value,
          LeftOperator: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('more'))?.Operator ?? '<=',
          RightAmount: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'))?.Value,
          RightOperator: conditions.find(x => x.PropName == 'Amount' && x.Operator.includes('less'))?.Operator ?? '<=',
          CardBrand: cardBrand?.Value ?? [],
          CardBrandOperator: cardBrand?.Operator ?? 'any',
          CardType: cardType?.Value ?? [],
          CardTypeOperator: cardType?.Operator ?? 'any',
          CardCategory: cardCategory?.Value ?? [],
          CardCategoryOperator: cardCategory?.Operator ?? 'any',
          CardCountry: cardCountry?.Value ?? [],
          CardCountryOperator: cardCountry?.Operator ?? 'any',
          CardBank: cardBank?.Value ?? [],
          CardBankOperator: cardBank?.Operator ?? 'any',
          CardBin: cardBin?.Value ?? [],
          CardBinOperator: cardBin?.Operator ?? 'any',
        }
        this.Form.patchValue(patch);
      }

    }).finally(() => {
      this.pending = false;
    });
  }

  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        Rate, RateMode,
        Min, MinMode,
        Max, MaxMode,
        Fix, FixMode,
        RoundingMode, RoundingDigit,
        EndDate,
        LeftAmount, LeftOperator,
        RightAmount, RightOperator,
        CardBrand, CardBrandOperator,
        CardType, CardTypeOperator,
        CardCategory, CardCategoryOperator,
        CardCountry, CardCountryOperator,
        CardBank, CardBankOperator,
        CardBin, CardBinOperator,
        Comment
      } = this.Form.value;

      let conditions: FeeCondition[] = [];

      if (EndDate) {
        conditions.push({PropName: 'EndDate', Operator: 'earlier', Value: EndDate});
      }
      if (LeftAmount) {
        conditions.push({PropName: 'Amount', Operator: LeftOperator == '<' ? 'more' : 'moreEqual', Value: LeftAmount});
      }
      if (RightAmount) {
        conditions.push({
          PropName: 'Amount',
          Operator: RightOperator == '<' ? 'less' : 'lessEqual',
          Value: RightAmount
        });
      }
      if (CardBrand?.length > 0) {
        conditions.push({PropName: 'CardBrand', Operator: CardBrandOperator, Value: CardBrand});
      }
      if (CardCountry?.length > 0) {
        conditions.push({PropName: 'CardCountry', Operator: CardCountryOperator, Value: CardCountry});
      }
      if (CardType?.length > 0) {
        conditions.push({PropName: 'CardType', Operator: CardTypeOperator, Value: CardType});
      }
      if (CardBin?.length > 0) {
        conditions.push({PropName: 'CardBin', Operator: CardBinOperator, Value: CardBin});
      }
      if (CardType?.length > 0) {
        conditions.push({PropName: 'CardType', Operator: CardTypeOperator, Value: CardType});
      }
      if (CardCategory?.length > 0) {
        conditions.push({PropName: 'CardCategory', Operator: CardCategoryOperator, Value: CardCategory});
      }
      if (CardBank?.length > 0) {
        conditions.push({PropName: 'CardBank', Operator: CardBankOperator, Value: CardBank});
      }

      if (this.data.action == 'ADD') {
        this.admin.createFeeRate({
          FeeGroupId: this.data.feeGroup.Id,
          Rate, RateMode, Min, MinMode, Max, MaxMode, Fix, FixMode,
          RoundingMode, RoundingDigit, Comment,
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
          Rate, RateMode, Min, MinMode, Max, MaxMode, Fix, FixMode,
          RoundingMode, RoundingDigit, Comment,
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
  };

  private removeFirst = <T>(array: T[], toRemove: T): void => {
    const index = array.indexOf(toRemove);
    if (index !== -1) {
      array.splice(index, 1);
    }
  };

  newChipOption(options: any, value: string, propName: string) {
    if (!options.some(x => x[propName] == value)) {
      options.push({[propName]: value});
    }
  }

  selectChip(chip: any, control: string, prop: string) {
    if (!this.isChipSelected(chip, control, prop)) {
      this.Form.controls[control].setValue([chip[prop], ...this.Form.controls[control].value]);
    } else {
      let index = this.Form.controls[control].value?.indexOf(chip[prop]);
      this.Form.controls[control].value?.splice(index, 1);
    }
  }

  isChipSelected(chip: any, control: string, prop: string) {
    return this.Form.controls[control].value?.some((x) => x == chip[prop]);
  }


  filterOptions = (options, props, filter) => {
    if (!filter)
      return options;
    return [...options].filter(x => props.some(p => x[p].toLowerCase().includes(filter.toLowerCase())))
  }

  sortOptions(options: any[], propName: string) {
    return options?.sort((a, b) => a[propName] > b[propName] ? 1 : -1)
  }
}
