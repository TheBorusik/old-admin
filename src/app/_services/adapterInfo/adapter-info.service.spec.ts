import { TestBed } from '@angular/core/testing';

import { AdapterInfoService } from './adapter-info.service';

describe('AdapterInfoService', () => {
  let service: AdapterInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdapterInfoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
