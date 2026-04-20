import {ComponentFixture, TestBed} from '@angular/core/testing';

import {RateProcessorsComponent} from './rate-processors.component';

describe('RateProcessorsComponent', () => {
  let component: RateProcessorsComponent;
  let fixture: ComponentFixture<RateProcessorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RateProcessorsComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateProcessorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
