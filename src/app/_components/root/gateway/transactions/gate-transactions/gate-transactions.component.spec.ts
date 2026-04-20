import {ComponentFixture, TestBed} from '@angular/core/testing';

import {GateTransactionsComponent} from './gate-transactions.component';

describe('GateTransactionsComponent', () => {
  let component: GateTransactionsComponent;
  let fixture: ComponentFixture<GateTransactionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GateTransactionsComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GateTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
