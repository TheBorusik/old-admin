import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReleasesNextComponent } from './releases.next.component';

describe('ReleasesNextComponent', () => {
  let component: ReleasesNextComponent;
  let fixture: ComponentFixture<ReleasesNextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReleasesNextComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReleasesNextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
