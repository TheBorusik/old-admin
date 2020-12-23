import { TestBed } from '@angular/core/testing';

import { RateFactoryService } from './rate-factory.service';

describe('RateFactoryService', () => {
  let service: RateFactoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RateFactoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
