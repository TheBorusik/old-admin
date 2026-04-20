import {Component, EventEmitter, Inject} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {EditGlobalModelsDialogComponentData} from "../edit-global-models-dialog.component";
import {Observable} from "rxjs";
import {map, startWith} from "rxjs/operators";
import {MatAutocompleteSelectedEvent} from "@angular/material/autocomplete";

export interface AddGlobalModelDialogComponentData {
  Categories: string[]
}

@Component({
  selector: 'app-add-global-model-dialog',
  templateUrl: './add-global-model-dialog.component.html',
  styleUrls: ['./add-global-model-dialog.component.scss']
})
export class AddGlobalModelDialogComponent {
  classForm: FormGroup;
  selected = new EventEmitter<string>();
  filteredOptions!: Observable<string[]>;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AddGlobalModelDialogComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: AddGlobalModelDialogComponentData
  ) {
    this.classForm = this.fb.group({
      category: ['', Validators.required],
      name: ['', Validators.required]
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.classForm.valid) {
      this.dialogRef.close(this.classForm.value);
    }
  }

  ngOnInit() {
    // Создаем отфильтрованные опции
    this.filteredOptions = this.classForm.get("category").valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || ''))
    );
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.data.Categories.filter(option =>
      option.toLowerCase().includes(filterValue)
    );
  }

  onOptionSelected(event: MatAutocompleteSelectedEvent): void {
    this.classForm.get("category").setValue(event.option.value);
  }

  onInput(event: any): void {
    this._filter(event.target.value)
  }

  displayFn(value: string): string {
    return value || '';
  }

  changeCatagory($event: Event) {
    this.classForm.get("category").setValue(event.target);
  }
}
