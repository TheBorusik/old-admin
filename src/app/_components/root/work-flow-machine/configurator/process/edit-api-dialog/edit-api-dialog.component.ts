import {Component, ElementRef, HostListener, Inject, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators, FormArray, FormControl} from '@angular/forms';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import {MatChipInputEvent} from '@angular/material/chips';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {WfmService} from "../../../../../../_services/wfm/wfm.service";
import {EditGlobalModelsDialogComponentData} from "../edit-global-models-dialog/edit-global-models-dialog.component";
import {AuthAdapterService, Role} from "../../../../../../_services/auth-adapter/auth-adapter.service";
import {AppService} from "../../../../../../_services/app/app.service";


export interface EditApiDialogComponentData {
  ProcessName: string;
  ProcessTypeName: string;
}


@Component({
  selector: 'app-edit-api-dialog',
  templateUrl: './edit-api-dialog.component.html',
  styleUrls: ['./edit-api-dialog.component.scss']
})
export class EditApiDialogComponent implements OnInit {

  apiForm: FormGroup;
  isDropdownOpen = false;

  handlerTypes = ['Sync', 'Async', 'Execute'];

  availableRoles: Role[] = []

  editorOptions = {
    theme: 'vs-dark',
    language: 'json',
    automaticLayout: true,
    minimap: {enabled: false},
    fontSize: 14,
    lineNumbers: 'on'
  };

  defaultCommandDTO = JSON.stringify([
    {
      "Name": "Name",
      "Type": "string",
      "IsRequired": true
    }
  ], null, 2);

  defaultResultDTO = JSON.stringify([
    {
      "Name": "Result",
      "Type": "object",
      "Properties": [
        {
          "Name": "Success",
          "Type": "boolean"
        }
      ]
    }
  ], null, 2);

  constructor(public dialogRef: MatDialogRef<EditApiDialogComponent>,
              private fb: FormBuilder,
              public wfm: WfmService,
              public app: AppService,
              public authAdapter: AuthAdapterService,
              @Inject(MAT_DIALOG_DATA) public data: EditApiDialogComponentData
  ) {
    this.apiForm = this.fb.group({
      methodName: [this.data.ProcessName, Validators.required],
      handlerType: ['Execute', Validators.required],
      saveManual: [true],
      saveCompleted: [true],
      selectedRoles: [[], [Validators.required, Validators.minLength(1)]],
      commandDTO: [],
      resultDTO: []
    });

  }

  ngOnInit(): void {

    this.wfm.getApiRelatedData(this.data.ProcessName).then((result) => {
      this.availableRoles = result.Roles;
      this.apiForm.get("commandDTO").setValue(JSON.stringify(result.CommandDTO));
      this.apiForm.get("resultDTO").setValue(JSON.stringify(result.ResultDTO));
      this.apiForm.get("selectedRoles").setValue(result.PermissionRoles.map(x => x.RoleId));
      this.formatJson("commandDTO");
      this.formatJson("resultDTO");
    })
  }

  // ПРОСТОЙ TOGGLE DROPDOWN
  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // Выбор/отмена выбора роли
  selectRole(roleId: number): void {
    const selectedRoles = [...this.apiForm.get('selectedRoles')?.value || []];
    const index = selectedRoles.indexOf(roleId);

    if (index > -1) {
      selectedRoles.splice(index, 1);
    } else {
      selectedRoles.push(roleId);
    }

    this.apiForm.get('selectedRoles')?.setValue(selectedRoles);
  }

  // Удаление роли
  removeRole(roleId: number): void {
    const selectedRoles = [...this.apiForm.get('selectedRoles')?.value || []];
    const index = selectedRoles.indexOf(roleId);

    if (index > -1) {
      selectedRoles.splice(index, 1);
      this.apiForm.get('selectedRoles')?.setValue(selectedRoles);
    }
  }

  // Получение выбранных ролей
  getSelectedRoles(): Role[] {
    const selectedIds = this.apiForm.get('selectedRoles')?.value || [];
    return this.availableRoles.filter(role => selectedIds.includes(role.RoleId));
  }

  // Проверка выбрана ли роль
  isRoleSelected(roleId: number): boolean {
    const selectedRoles = this.apiForm.get('selectedRoles')?.value || [];
    return selectedRoles.includes(roleId);
  }

  // Проверка ошибки
  hasRoleError(): boolean {
    const control = this.apiForm.get('selectedRoles');
    return control ? control.invalid && control.touched : false;
  }

  // Форматирование JSON
  formatJson(fieldName: string): void {
    const control = this.apiForm.get(fieldName);
    if (!control) return;

    try {
      const json = JSON.parse(control.value);
      control.setValue(JSON.stringify(json, null, 2));
    } catch (e) {
      // Если невалидный JSON, не форматируем
    }
  }

  // Отправка формы
  onSubmit(): void {
    if (this.apiForm.valid) {
      const formData = {
        MethodName: this.apiForm.value.methodName,
        Description: this.apiForm.value.methodName,
        HandlerType: this.apiForm.value.handlerType,
        SaveManual: this.apiForm.value.saveManual,
        SaveCompleted: this.apiForm.value.saveCompleted,
        Roles: this.getSelectedRoles().map(r => r.Name),
        CommandDTO: JSON.parse(this.apiForm.value.commandDTO),
        ResultDTO: JSON.parse(this.apiForm.value.resultDTO)
      };

      this.wfm.upsertApi(formData).then(result => {
        this.app.say('accent', 'API updated', 1);
      })

      // Отправка на сервер
    } else {
      this.apiForm.markAllAsTouched();
    }
  }

  // Получение статуса JSON валидации
  getJsonStatus(fieldName: string): { icon: string; text: string; valid: boolean } {
    const validation = this.validateJson(fieldName);
    return {
      icon: validation.valid ? '✓' : '✗',
      text: validation.valid ? 'Valid JSON' : 'Invalid JSON',
      valid: validation.valid
    };
  }

  // Валидация JSON
  validateJson(fieldName: string): { valid: boolean; error?: string } {
    const control = this.apiForm.get(fieldName);
    if (!control || !control.value) {
      return {valid: true};
    }

    try {
      JSON.parse(control.value);
      return {valid: true};
    } catch (error: any) {
      return {valid: false, error: error.message};
    }
  }

  isValidForm() {
    return this.apiForm.valid;
  }

}

