import {FeeGroup} from '../../../../../_services/admin-area/admin-area.service';
import {FeeRateRow} from './feeRate.row';

export class FeeGroupRow implements FeeGroup {
  Id: number;
  MercId: number;
  Operation: string;
  FeeType: string;
  Currency: string;
  Gate: string;
  Status: string;
  TerminalId: number;

  FeeRates: FeeRateRow[];
  Selected: boolean;

  constructor(feeGroup: FeeGroupRow) {
    this.Id = feeGroup.Id;
    this.Operation = feeGroup.Operation;
    this.FeeType = feeGroup.FeeType;
    this.TerminalId = feeGroup.TerminalId;
    this.Gate = feeGroup.Gate;
    this.Currency = feeGroup.Currency;
    this.Status = feeGroup.Status;
    this.FeeRates = feeGroup.FeeRates.map(x => new FeeRateRow(x));
  }


  toggle = (selected: boolean = null) => this.toggleFees(this.Selected = selected == null ? !this.Selected : selected);

  toggleFee = (feeRate: FeeRateRow) => {
    this.Selected = true;
    feeRate.toggle();
  };

  toggleFees = (selected: boolean) => this.FeeRates.forEach(x => x.toggle(selected));

}
