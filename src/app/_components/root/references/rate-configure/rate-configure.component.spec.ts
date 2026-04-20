import {ComponentFixture, TestBed} from '@angular/core/testing';

import {RateConfigureComponent} from './rate-configure.component';

describe('RateConfigureComponent', () => {
  let component: RateConfigureComponent;
  let fixture: ComponentFixture<RateConfigureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RateConfigureComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateConfigureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
