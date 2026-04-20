import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PaymentSystemTypesComponent} from './payment-system-types.component';

describe('PaymentSystemTypesComponent', () => {
  let component: PaymentSystemTypesComponent;
  let fixture: ComponentFixture<PaymentSystemTypesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaymentSystemTypesComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentSystemTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
