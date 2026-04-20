import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddGlobalModelDialogComponent } from './add-global-model-dialog.component';

describe('AddGlobalModelDialogComponent', () => {
  let component: AddGlobalModelDialogComponent;
  let fixture: ComponentFixture<AddGlobalModelDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddGlobalModelDialogComponent]
    });
    fixture = TestBed.createComponent(AddGlobalModelDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
