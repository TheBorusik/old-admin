import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateFactoryComponent } from './rate-factory.component';

describe('RateFactoryComponent', () => {
  let component: RateFactoryComponent;
  let fixture: ComponentFixture<RateFactoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateFactoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateFactoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
