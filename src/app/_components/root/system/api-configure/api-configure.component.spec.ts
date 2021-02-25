import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiConfigureComponent } from './api-configure.component';

describe('ApiConfigureComponent', () => {
  let component: ApiConfigureComponent;
  let fixture: ComponentFixture<ApiConfigureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApiConfigureComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApiConfigureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
