import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReleasesProcessesDialogComponent } from './releases.processes.dialog.component';

describe('ReleasesProcessesDialogComponent', () => {
  let component: ReleasesProcessesDialogComponent;
  let fixture: ComponentFixture<ReleasesProcessesDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReleasesProcessesDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReleasesProcessesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
