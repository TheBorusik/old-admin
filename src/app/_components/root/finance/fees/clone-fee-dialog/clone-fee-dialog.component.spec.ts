import {ComponentFixture, TestBed} from '@angular/core/testing';

import {CloneFeeDialogComponent} from './clone-fee-dialog.component';

describe('CloneFeeDialogComponent', () => {
  let component: CloneFeeDialogComponent;
  let fixture: ComponentFixture<CloneFeeDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CloneFeeDialogComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CloneFeeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
