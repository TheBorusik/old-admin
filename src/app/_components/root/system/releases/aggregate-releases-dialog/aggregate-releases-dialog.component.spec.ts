import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JoinReleasesDialogComponent } from './join-releases-dialog.component';

describe('JoinReleasesDialogComponent', () => {
  let component: JoinReleasesDialogComponent;
  let fixture: ComponentFixture<JoinReleasesDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JoinReleasesDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JoinReleasesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
