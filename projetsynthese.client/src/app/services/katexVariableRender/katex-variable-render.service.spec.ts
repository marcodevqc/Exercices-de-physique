import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { KatexVariableRenderService } from './katex-variable-render.service';
import { ConstantesUnitesService } from '../constantesUnites/constantes-unites.service';

describe('KatexVariableRenderService', () => {
  let service: KatexVariableRenderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule], // Importation du module de test pour HttpClient
      providers: [KatexVariableRenderService, ConstantesUnitesService], // Déclaration explicite des services
    });
    service = TestBed.inject(KatexVariableRenderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
