import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WfmComponent } from './wfm.component';

describe('WfmComponent', () => {
  let component: WfmComponent;
  let fixture: ComponentFixture<WfmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WfmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WfmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
