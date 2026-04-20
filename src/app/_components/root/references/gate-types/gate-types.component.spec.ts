import {ComponentFixture, TestBed} from '@angular/core/testing';

import {GateTypesComponent} from './gate-types.component';

describe('GateTypesComponent', () => {
  let component: GateTypesComponent;
  let fixture: ComponentFixture<GateTypesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GateTypesComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GateTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
