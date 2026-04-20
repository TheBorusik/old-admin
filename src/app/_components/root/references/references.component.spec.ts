import {ComponentFixture, TestBed} from '@angular/core/testing';

import {References} from './references.component';

describe('ReferencesComponent', () => {
  let component: References;
  let fixture: ComponentFixture<References>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [References]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(References);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
