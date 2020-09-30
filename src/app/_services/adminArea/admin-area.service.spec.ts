import { TestBed } from '@angular/core/testing';

import { AdminAreaService } from './admin-area.service';

describe('AdminAreaService', () => {
  let service: AdminAreaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminAreaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
