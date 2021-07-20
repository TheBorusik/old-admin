import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddLimitDialogComponent } from './add-limit-dialog.component';

describe('AddLimitDialogComponent', () => {
  let component: AddLimitDialogComponent;
  let fixture: ComponentFixture<AddLimitDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddLimitDialogComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddLimitDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
