import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddScriptDialogComponent } from './add-script-dialog.component';

describe('AddDialogComponent', () => {
  let component: AddScriptDialogComponent;
  let fixture: ComponentFixture<AddScriptDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddScriptDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddScriptDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
