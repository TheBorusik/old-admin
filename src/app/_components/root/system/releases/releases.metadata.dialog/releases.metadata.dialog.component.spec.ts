import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReleasesMetadataDialogComponent } from './releases.metadata.dialog.component';

describe('ReleasesMetadataDialogComponent', () => {
  let component: ReleasesMetadataDialogComponent;
  let fixture: ComponentFixture<ReleasesMetadataDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReleasesMetadataDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReleasesMetadataDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
