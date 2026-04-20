import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PaymentRoutesComponent} from './payment-routes.component';

describe('PaymentRoutesComponent', () => {
  let component: PaymentRoutesComponent;
  let fixture: ComponentFixture<PaymentRoutesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaymentRoutesComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentRoutesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
