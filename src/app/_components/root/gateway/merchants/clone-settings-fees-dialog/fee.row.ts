export interface Fee {
  Id: number,
  SettingId: number,
  Name: string,
  Formula: string,
  BeginDate: string,
  EndDate: string,
  MercId: number,
  AuthId: number,
  Operation: string,
  PaymentSystem: string,
  Gate: string,
  Channel: string,
  Currency: string,
  Country: string;
}

export class FeeRow {
  Id: number;
  SettingId: number;
  Name: string;
  Formula: string;
  BeginDate: string;
  EndDate: string;
  MercId: number;
  AuthId: number;
  Operation: string;
  PaymentSystem: string;
  Gate: string;
  Channel: string;
  Currency: string;
  Country: string;

  Selected: boolean;

  constructor(fee: Fee) {
    this.Id = fee.Id;
    this.SettingId = fee.Id;
    this.Name = fee.Name;
    this.Formula = fee.Formula;
    this.BeginDate = fee.BeginDate;
    this.EndDate = fee.EndDate;
    this.MercId = fee.Id;
    this.AuthId = fee.Id;
    this.Operation = fee.Operation;
    this.PaymentSystem = fee.PaymentSystem;
    this.Gate = fee.Gate;
    this.Channel = fee.Channel;
    this.Currency = fee.Currency;
    this.Country = fee.Country;
    this.Selected = false;
  }

  toggle = (selected: boolean = null) => this.Selected = selected == null ? !this.Selected : selected;
}
