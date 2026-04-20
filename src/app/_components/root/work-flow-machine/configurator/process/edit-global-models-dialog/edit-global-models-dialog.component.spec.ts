import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditGlobalModelsDialogComponent } from './edit-global-models-dialog.component';

describe('EditGlobalModelsDialogComponent', () => {
  let component: EditGlobalModelsDialogComponent;
  let fixture: ComponentFixture<EditGlobalModelsDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditGlobalModelsDialogComponent]
    });
    fixture = TestBed.createComponent(EditGlobalModelsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
