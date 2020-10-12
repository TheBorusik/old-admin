import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkFlowMachineComponent } from './work-flow-machine.component';

describe('WorkFlowMachineComponent', () => {
  let component: WorkFlowMachineComponent;
  let fixture: ComponentFixture<WorkFlowMachineComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkFlowMachineComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkFlowMachineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
