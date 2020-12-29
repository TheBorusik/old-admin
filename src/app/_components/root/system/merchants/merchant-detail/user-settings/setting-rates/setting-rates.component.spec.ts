import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingRatesComponent } from './setting-rates.component';

describe('SettingRatesComponent', () => {
  let component: SettingRatesComponent;
  let fixture: ComponentFixture<SettingRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettingRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
