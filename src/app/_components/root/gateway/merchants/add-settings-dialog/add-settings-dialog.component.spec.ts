import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSettingsDialogComponent } from './add-settings-dialog.component';

describe('AddSettingsDialogComponent', () => {
  let component: AddSettingsDialogComponent;
  let fixture: ComponentFixture<AddSettingsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddSettingsDialogComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddSettingsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
