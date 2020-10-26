import { TestBed } from '@angular/core/testing';

import { WfmService } from './wfm.service';

describe('WfmService', () => {
  let service: WfmService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WfmService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
