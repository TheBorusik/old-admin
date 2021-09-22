import {Fee, FeeRow} from './fee.row';

export interface Setting {
  Id: number,
  Enabled: boolean;
  AuthId: number,
  TerminalAccessId: number,
  Mps: string,
  Gate: string,
  Channel: string,
  OperType: string,
  Currency: string,
  Country: string;
  Fees: Fee[]
}


export class SettingRow {
  Id: number;
  AuthId: number;
  Enabled: boolean;
  TerminalAccessId: number;
  Mps: string;
  Gate: string;
  Channel: string;
  OperType: string;
  Currency: string;
  Country: string;
  Fees: FeeRow[];

  Selected: boolean;

  constructor(setting: Setting) {
    this.Id = setting.Id;
    this.AuthId = setting.AuthId;
    this.Enabled = setting.Enabled;
    this.TerminalAccessId = setting.TerminalAccessId;
    this.Mps = setting.Mps;
    this.Gate = setting.Gate;
    this.Channel = setting.Channel;
    this.OperType = setting.OperType;
    this.Currency = setting.Currency;
    this.Country = setting.Country;
    this.Selected = false;
    this.Fees = setting.Fees.map(x => new FeeRow(x));
  }


  toggle = (selected: boolean = null) => this.toggleFees(this.Selected = selected == null ? !this.Selected : selected);

  toggleFee = (fee: FeeRow) => {
    this.Selected = true;
    fee.toggle();
  };

  toggleFees = (selected: boolean) => this.Fees.forEach(x => x.toggle(selected));
}
