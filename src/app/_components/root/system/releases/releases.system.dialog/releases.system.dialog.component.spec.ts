import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReleasesSystemDialogComponent } from './releases.system.dialog.component';

describe('ReleasesSystemDialogComponent', () => {
  let component: ReleasesSystemDialogComponent;
  let fixture: ComponentFixture<ReleasesSystemDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReleasesSystemDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReleasesSystemDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
