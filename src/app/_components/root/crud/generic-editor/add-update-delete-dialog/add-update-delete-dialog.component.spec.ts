import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AddUpdateDeleteDialogComponent} from './add-update-delete-dialog.component';

describe('AddUpdateDeleteDialogComponent', () => {
  let component: AddUpdateDeleteDialogComponent;
  let fixture: ComponentFixture<AddUpdateDeleteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddUpdateDeleteDialogComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddUpdateDeleteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
