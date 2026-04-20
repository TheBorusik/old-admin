import {FeeCondition, FeeRate} from '../../../../../_services/admin-area/admin-area.service';


export class FeeRateRow implements FeeRate {
  Id: number;
  FeeGroupId: number;
  Order: number;
  Rate: number;
  RateMode?: string;
  Min?: number;
  MinMode?: string;
  Max?: number;
  MaxMode?: string;
  Fix?: number;
  FixMode?: string;
  RoundingMode: string;
  RoundingDigit: number;
  Comment: string;
  Conditions?: FeeCondition[];

  Selected: boolean;

  constructor(feeRate: FeeRate) {
    this.Id = feeRate.Id;
    this.FeeGroupId = feeRate.Id;
    this.Order = feeRate.Order;
    this.Rate = feeRate.Rate;
    this.RateMode = feeRate.RateMode;
    this.Min = feeRate.Min;
    this.MinMode = feeRate.MinMode;
    this.Max = feeRate.Max;
    this.MaxMode = feeRate.MaxMode;
    this.Fix = feeRate.Fix;
    this.FixMode = feeRate.FixMode;
    this.RoundingMode = feeRate.RoundingMode;
    this.RoundingDigit = feeRate.RoundingDigit;
    this.Comment = feeRate.Comment;
    this.Conditions = feeRate.Conditions;

    this.Selected = false;
  }

  toggle = (selected: boolean = null) => this.Selected = selected == null ? !this.Selected : selected;
}
