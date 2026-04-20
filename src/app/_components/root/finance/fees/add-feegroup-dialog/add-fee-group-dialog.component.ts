import {Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppService} from '../../../../../_services/app/app.service';
import {CrudService} from '../../../../../_services/crud/crud.service';
import {AdminAreaService} from '../../../../../_services/admin-area/admin-area.service';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';

interface RelatedData {
  Terminals: Array<{ Id: string, Gate: string, Currency: string }>,
  Operations: Array<{ Name: string }>,
  FeeTypes: Array<{ Name: string }>,
  Statuses: Array<{ Name: string }>,
}

interface AddFeeGroupDialogData {
  MercId: number;
}

@Component({
  selector: 'add-fee-group-dialog',
  templateUrl: './add-fee-group-dialog.component.html',
  styleUrls: ['./add-fee-group-dialog.component.scss']
})

export class AddFeeGroupDialogComponent implements OnInit {

  Form: FormGroup;
  RelatedData: RelatedData;
  pending: boolean;

  constructor(public dialogRef: MatDialogRef<AddFeeGroupDialogComponent>,
              public app: AppService,
              public crud: CrudService,
              private formBuilder: FormBuilder,
              public admin: AdminAreaService,
              @Inject(MAT_DIALOG_DATA)
              public data: AddFeeGroupDialogData) {
    this.Form = this.formBuilder.group({
      Terminal: [null, Validators.required],
      Operation: [null, Validators.required],
      FeeType: [null, Validators.required],
      Status: [null, Validators.required],
    });

    this.pending = true;
  }

  ngOnInit(): void {
    this.admin.getFeeGroupsRelatedData(this.data.MercId).then((relatedData: RelatedData) => {
      this.RelatedData = relatedData;
    }).finally(() => {
      this.pending = false;
    });
  }

  onSubmit(): void {
    if (this.Form.valid) {
      this.pending = true;
      const {
        Terminal, Operation, FeeType, Status
      } = this.Form.value;

      this.admin.createFeeGroup({
        MercId: this.data.MercId,
        AuthId: null,
        TerminalId: Terminal.Id,
        Gate: Terminal.Gate,
        Currency: Terminal.Currency,
        Operation: Operation.Name,
        FeeType: FeeType.Name,
        Status: Status.Name,
      })
        .then(_ => this.dialogRef.close(true))
        .catch(this.sayError)
        .finally(() => this.pending = false);


    }
  }

  sayError = (error) => this.app.say('warn', 'Error: ' + error, 100, null, null, 'OK');

  toggleAllSelection(control: MatSelect, select: boolean) {
    control.options.forEach((item: MatOption) => select ? item.deselect() : item.select());
    if (!select) {
      control.close();
    }
  }

  getOptionValue = (option: any, props: Array<string>) => props.map(x => option[x]).join(' : ');

  sortTerminals = (terminals: any[]) => {
    return terminals ? terminals.sort((a, b) => a.Gate > b.Gate ? 1 : -1) : terminals;
  };

  filterOptions = (options, props, filter) => {
    if (!filter) {
      return options;
    }
    return options?.filter(x => props.some(p => x[p].toString().toLowerCase().includes(filter.toLowerCase()))
    );
  };


}
