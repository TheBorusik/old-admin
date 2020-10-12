import {async, ComponentFixture, TestBed} from '@angular/core/testing';

import {CommandTesterComponent} from './command-tester.component';

describe('CommandTesterComponent', () => {
  let component: CommandTesterComponent;
  let fixture: ComponentFixture<CommandTesterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CommandTesterComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommandTesterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
