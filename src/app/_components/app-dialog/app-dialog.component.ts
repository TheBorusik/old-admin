import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {CodemirrorComponent} from '@ctrl/ngx-codemirror';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Type} from '../../_services/rate-factory/rate-factory.service';
import {Permission} from '../../_services/auth-adapter/auth-adapter.service';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';

@Component({
  selector: 'app-app-dialog',
  templateUrl: './app-dialog.component.html',
  styleUrls: ['./app-dialog.component.scss']
})
export class AppDialogComponent implements OnInit, AfterViewInit {
  type: string;
  icon: string;
  title: string;
  subtitle?: string;
  message?: string;
  additional?: any;

  InputRequestForm: FormGroup;
  InputRequestTow: FormGroup;
  Merchant: FormGroup;
  Terminal: FormGroup;
  Settings: FormGroup;
  GateTypes: Type[];
  User: FormGroup;
  Operator: FormGroup;
  InputRequest: string;
  CodeMirror: string;
  Submit: boolean;
  content = '';

  Permissions: Permission[] = [];
  PermissionIds = [];
  permissionDataSource = new MatTableDataSource<Permission>(this.Permissions);
  selection = new SelectionModel<Permission>(true, []);
  displayedColumns: string[] = ['Select', 'PermissionId', 'Name'];

  @ViewChild('codeReader', {static: false}) codeReader: CodemirrorComponent;
  @ViewChild('codeEditor', {static: false}) codeEditor: CodemirrorComponent;
  @ViewChild('Setting', {static: false}) Setting: CodemirrorComponent;
  @ViewChild('AdditionalData', {static: false}) AdditionalData: CodemirrorComponent;

  constructor(private formBuilder: FormBuilder, private dialog: MatDialog, private snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
    switch (this.type) {
      case 'InputRequest': {
        this.InputRequestForm = this.formBuilder.group({
          InputRequest: ['', Validators.required],
        });
        break;
      }
      case 'InputRequestTow': {
        this.InputRequestTow = this.formBuilder.group({
          InputOne: ['', Validators.required],
          InputTow: [''],
        });
        break;
      }
      case 'Merchant': {
        this.Merchant = this.formBuilder.group({
          Name: ['', Validators.required],
          Company: ['', Validators.required],
          CompanyEng: ['', Validators.required],
          AgreementNumber: ['', Validators.required],
          AgreementDate: [new Date(), Validators.required],
          INN: ['', Validators.required],
          OKPP: ['', Validators.required],
          OGRN: ['', Validators.required],
          License: ['', Validators.required],
          DirectorName: ['', Validators.required],
          DirectorSurname: ['', Validators.required],
          Phone: ['', Validators.required],
          Email: ['', Validators.required],
        });
        break;
      }
      case 'Terminal': {
        this.Terminal = this.formBuilder.group({
          Name: ['', Validators.required],
          Gate: ['', Validators.required],
          Currency: ['', Validators.required]
        });
        break;
      }
      case 'User': {
        this.User = this.formBuilder.group({
          Name: ['', Validators.required],
          AuthId: ['', Validators.required],
          MercId: ['', Validators.required],
          EcomAllowed: [false],
          HybridAllowed: [false]
        });
        break;
      }
      case 'Operator': {
        this.Operator = this.formBuilder.group({
          Name: ['', Validators.required],
          Surname: ['', Validators.required],
          AuthId: ['', Validators.required],
          MercId: ['', Validators.required]
        });
        break;
      }
      case 'Settings': {
        this.Settings = this.formBuilder.group({
          // SettingId: ['', Validators.required],
          Name: ['', Validators.required],
          AuthId: ['', Validators.required],
          TerminalId: ['', Validators.required],
          Mps: ['', Validators.required],
          Channel: ['', Validators.required],
          OperType: ['', Validators.required],
          Currency: ['', Validators.required],
          Account: ['', Validators.required],
          OnlineEcomEnabled: [false, Validators.required],
          OnlineP2PEnabled: [false, Validators.required],
          OnlineDirectEnabled: [false, Validators.required],
        });
        break;
      }
    }
  }

  ngAfterViewInit(): void {
    switch (this.type) {
      case 'CodeMirror': {
        this.codeReader.codeMirror.setValue(this.additional['CodeMirror']);
        break;
      }
      case 'EditCodeMirror': {
        this.codeEditor.codeMirror.setValue(this.additional['CodeMirror']);
        break;
      }
      case 'Terminal': {
        this.Setting.codeMirror.setValue('{}');
        break;
      }
      case 'User': {
        this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
      case 'Operator': {
        this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
      case 'Settings': {
        this.AdditionalData.codeMirror.setValue('{}');
        break;
      }
    }
  }

  validation() {
    // TODO: Create method for validators
  }

  addPermissionIds() {
    this.selection.selected.forEach(permission => {
      this.PermissionIds.push(permission.PermissionId);
    });
    console.log(this.PermissionIds);
  }

  // Копирование в буфер
  copyStringToClipboard(copyData: string) {
    const el = document.createElement('textarea');
    el.value = copyData;
    el.setAttribute('readonly', '');
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      this.snackBar.open('Copied to clipboard', null, {
        panelClass: 'primary-snack-bar',
        duration: 5000,
        verticalPosition: 'top',
        horizontalPosition: 'center'
      });
    } catch (err) {
      // TODO Catch error
    }
    document.body.removeChild(el);
  }

  submit() {
    switch (this.type) {
      case 'InputRequest': {
        if (!this.InputRequestForm.invalid) {
          this.Submit = true;
          this.InputRequest = this.InputRequestForm.get('InputRequest').value;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'InputRequestTow': {
        if (!this.InputRequestTow.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Merchant': {
        if (!this.Merchant.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Terminal': {
        if (!this.Terminal.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'User': {
        if (!this.User.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Operator': {
        if (!this.Operator.invalid) {
          this.Submit = true;
          this.dialog.getDialogById(this.type + '-dialog').close();
        }
        break;
      }
      case 'Permissions': {
        this.addPermissionIds();
        this.Submit = true;
        this.dialog.getDialogById(this.type + '-dialog').close();
        break;
      }
    }
  }

  applyFilter(event: Event, type: string) {
    const filterValue = (event.target as HTMLInputElement).value;
    switch (type) {
      case 'permission': {
        this.permissionDataSource.filter = filterValue.trim().toLowerCase();
        if (this.permissionDataSource.paginator) {
          this.permissionDataSource.paginator.firstPage();
        }
        break;
      }
    }
  }

  isAllSelected(source: MatTableDataSource<Permission>) {
    const numSelected = this.selection.selected.length;
    const numRows = source.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle(source: MatTableDataSource<Permission>) {
    this.isAllSelected(source) ?
      this.selection.clear() :
      source.filteredData.forEach(row => this.selection.select(row));
  }

  checkboxLabel(source: MatTableDataSource<Permission>, row?: Permission): string {
    if (!row) {
      return `${this.isAllSelected(source) ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.PermissionId + 1}`;
  }
}
