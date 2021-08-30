import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {AppService} from "../../../../../_services/app/app.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AdminAreaService} from "../../../../../_services/admin-area/admin-area.service";
import {MatTableDataSource} from "@angular/material/table";
import {SelectionModel} from "@angular/cdk/collections";
import {animate, state, style, transition, trigger} from "@angular/animations";

interface CloneSettingsFeesDialogComponentData {
  MercId: number,
  AuthId: number;
}

interface RelatedData {
  Merchants: Merchant[],
  Settings: Setting[]
}

interface Merchant {
  Id: number,
  Name: string,
  Auths: Auth[]
}

interface Auth {
  Id: number,
  Name: string
}

interface Setting {
  Id: number,
  AuthId: number,
  TerminalAccessId: number,
  Mps: string,
  Gate: string,
  Channel: string,
  OperType: string,
  Currency: string,
  Country: string;
  Fees: Fee[]

  Selected: boolean;
}

interface Fee {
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

  Selected: boolean;
}

@Component({
  selector: 'app-clone-settings-fees-dialog',
  templateUrl: './clone-settings-fees-dialog.component.html',
  styleUrls: ['./clone-settings-fees-dialog.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class CloneSettingsFeesDialogComponent implements OnInit {
  settingsColumns: string[] = ['Select', 'TerminalAccessId', 'OperType', 'Mps', 'Gate', 'Channel', 'Currency', 'Country', 'Action'];
  feeColumns: string[] = ['Select', 'Name', 'Formula', 'BeginDate', 'EndDate'];
  expandedSetting: Setting;
  selection = new SelectionModel<Setting>(true, []);
  settings: MatTableDataSource<Setting>;
  merchants: Merchant[];
  FormGroup: FormGroup;

  pending: boolean;


  constructor(public dialogRef: MatDialogRef<CloneSettingsFeesDialogComponent>,
              public app: AppService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: CloneSettingsFeesDialogComponentData) {
    this.pending = true;
    this.settings = new MatTableDataSource<Setting>([])
    this.merchants = new Array<Merchant>()
    this.FormGroup = this.formBuilder.group({
      MercId: [null, Validators.required],
      AuthId: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.admin.getCloneRelatedData({
      MercId: this.data.MercId,
      AuthId: this.data.AuthId
    }).then((relatedData: RelatedData) => {
      this.merchants = relatedData.Merchants;
      this.settings = new MatTableDataSource(relatedData.Settings);
    }).finally(() => this.pending = false);
  }

  //SETTING

  selectSetting = (setting: Setting) =>
    this.settings.data = this.updateSetting(this.settings.data, !setting.Selected, setting.Id);

  allSettingSelected = () => this.settings.data.every(x => x.Selected);

  settingToggle = () => this.settings.data = this.allSettingSelected()
    ? this.updateSetting(this.settings.data, false)
    : this.updateSetting(this.settings.data, true)

  //FEE-

  selectFee = (setting: Setting, fee: Fee) => {
    setting.Selected = true;
    setting.Fees = this.updateFees(setting.Fees, !fee.Selected, fee.Id);
  }

  allFeeSelected = (setting: Setting) =>
    setting.Fees.every(x => x.Selected);

  feeToggle = (setting: Setting) => setting.Fees = this.allFeeSelected(setting)
    ? this.updateFees(setting.Fees, false)
    : this.updateFees(setting.Fees, true);


  expandSetting = (setting: Setting | null) => this.expandedSetting = setting;

  onSubmit() {

    const filtered = this.settings.data.filter(x => x.Fees.some(x => x.Selected)).map(x => {
      return {...x, Fees: x.Fees.filter(x => x.Selected)}
    });

    console.log(filtered);

  }

  updateFees = (fees: Array<Fee>, Selected: boolean, id?: number) =>
    fees.map(x => id
      ? x.Id == id
        ? ({...x, Selected})
        : x
      : ({...x, Selected}))

  updateSetting = (settings: Array<Setting>, Selected: boolean, id?: number) =>
    settings.map(x => id
      ? id && x.Id == id
        ? ({...x, Selected, Fees: this.updateFees(x.Fees, Selected)})
        : x
      : ({...x, Selected, Fees: this.updateFees(x.Fees, Selected)}))


}
