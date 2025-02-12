import { TestBed } from '@angular/core/testing';

import { SessionActiviteService } from './session-activite.service';

describe('SessionActiviteService', () => {
  let service: SessionActiviteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionActiviteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
