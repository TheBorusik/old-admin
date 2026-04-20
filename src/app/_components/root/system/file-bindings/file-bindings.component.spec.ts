import {ComponentFixture, TestBed} from '@angular/core/testing';

import {FileBindingsComponent} from './file-bindings.component';

describe('FileBindingsComponent', () => {
  let component: FileBindingsComponent;
  let fixture: ComponentFixture<FileBindingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FileBindingsComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(FileBindingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
