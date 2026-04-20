import {ComponentFixture, TestBed} from '@angular/core/testing';

import {LocalizationImportDialogComponent} from './localization-import-dialog.component';

describe('LocalizationImportDialogComponent', () => {
  let component: LocalizationImportDialogComponent;
  let fixture: ComponentFixture<LocalizationImportDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LocalizationImportDialogComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(LocalizationImportDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
