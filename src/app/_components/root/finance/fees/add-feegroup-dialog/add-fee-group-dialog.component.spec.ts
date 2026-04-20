import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AddFeeGroupDialogComponent} from './add-fee-group-dialog.component';

describe('AddFeegroupDialogComponent', () => {
  let component: AddFeeGroupDialogComponent;
  let fixture: ComponentFixture<AddFeeGroupDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFeeGroupDialogComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFeeGroupDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
