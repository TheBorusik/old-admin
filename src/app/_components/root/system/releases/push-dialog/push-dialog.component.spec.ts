import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PushDialogComponent } from './push-dialog.component';

describe('PushDialogComponent', () => {
  let component: PushDialogComponent;
  let fixture: ComponentFixture<PushDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PushDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PushDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
