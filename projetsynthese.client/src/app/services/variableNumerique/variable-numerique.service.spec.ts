import { TestBed } from '@angular/core/testing';

import { VariableNumeriqueService } from './variable-numerique.service';

describe('VariableNumeriqueService', () => {
  let service: VariableNumeriqueService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VariableNumeriqueService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
