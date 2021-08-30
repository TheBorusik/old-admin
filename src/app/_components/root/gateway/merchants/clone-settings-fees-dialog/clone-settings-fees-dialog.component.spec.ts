import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloneSettingsFeesDialogComponent } from './clone-settings-fees-dialog.component';

describe('CloneSettingsFeesDialogComponent', () => {
  let component: CloneSettingsFeesDialogComponent;
  let fixture: ComponentFixture<CloneSettingsFeesDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CloneSettingsFeesDialogComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CloneSettingsFeesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
