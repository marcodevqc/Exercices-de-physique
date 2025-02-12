import { TestBed } from '@angular/core/testing';

import { CsrfService } from './csrf.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CsrfService', () => {
  let service: CsrfService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(CsrfService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
