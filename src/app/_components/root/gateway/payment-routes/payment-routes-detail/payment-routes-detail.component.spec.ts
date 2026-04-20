import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PaymentRoutesDetailComponent} from './payment-routes-detail.component';

describe('PaymentRoutesDetailComponent', () => {
  let component: PaymentRoutesDetailComponent;
  let fixture: ComponentFixture<PaymentRoutesDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaymentRoutesDetailComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentRoutesDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
