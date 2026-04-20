import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AddCatalogContentDialogComponent} from './add-catalog-content-dialog.component';

describe('AddCatalogContentDialogComponent', () => {
  let component: AddCatalogContentDialogComponent;
  let fixture: ComponentFixture<AddCatalogContentDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddCatalogContentDialogComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddCatalogContentDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
