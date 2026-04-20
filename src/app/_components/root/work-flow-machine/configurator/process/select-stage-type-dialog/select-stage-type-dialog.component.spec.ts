import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectStageTypeDialogComponent } from './select-stage-type-dialog.component';

describe('SelectStageTypeDialogComponent', () => {
  let component: SelectStageTypeDialogComponent;
  let fixture: ComponentFixture<SelectStageTypeDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SelectStageTypeDialogComponent]
    });
    fixture = TestBed.createComponent(SelectStageTypeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
