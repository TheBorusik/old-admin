import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRestartDialogComponent } from './add-restart-dialog.component';

describe('AddRestartDialogComponent', () => {
  let component: AddRestartDialogComponent;
  let fixture: ComponentFixture<AddRestartDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddRestartDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddRestartDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
