import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FullCodeEditDialogComponent } from './full-code-edit-dialog.component';

describe('FullCodeEditDialogComponent', () => {
  let component: FullCodeEditDialogComponent;
  let fixture: ComponentFixture<FullCodeEditDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FullCodeEditDialogComponent]
    });
    fixture = TestBed.createComponent(FullCodeEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
