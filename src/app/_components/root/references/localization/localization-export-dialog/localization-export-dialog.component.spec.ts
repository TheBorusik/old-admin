import {ComponentFixture, TestBed} from '@angular/core/testing';

import {LocalizationExportDialogComponent} from './localization-export-dialog.component';

describe('LocalizationExportDialogComponent', () => {
  let component: LocalizationExportDialogComponent;
  let fixture: ComponentFixture<LocalizationExportDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LocalizationExportDialogComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(LocalizationExportDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
