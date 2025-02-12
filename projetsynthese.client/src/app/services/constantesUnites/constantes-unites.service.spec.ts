import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConstantesUnitesService } from './constantes-unites.service';
import { Variable } from '../../models/variable';
import { Unite } from '../../models/unite';

describe('ConstantesUnitesService', () => {
  let service: ConstantesUnitesService;
  let httpMock: HttpTestingController;

  const mockVariable: Variable = { id: 1, nom: 'Gravité', max: 9.81, min: 9.81, increment: 1, unite: 'm/s²', isConstant: true };
  const mockUnite: Unite = { id: 1, nom: 'Kilogramme', };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ConstantesUnitesService]
    });

    service = TestBed.inject(ConstantesUnitesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Vérifie qu'il n'y a pas de requêtes HTTP non gérées
  });

  // TEST 1: getConstantes()
  it('should fetch all constantes as a logged user with credentials', () => {
    // Simulation des constantes retournées
    const mockConstantes: Variable[] = [
      { id: 1, nom: 'Gravité', max: 9.81, min: 9.81, increment: 0.01 }
    ];

    // Appel de la méthode
    service.getConstantes().subscribe((variables) => {
      expect(variables).toEqual(mockConstantes);
      expect(variables.length).toBe(1);
    });

    // Vérification de la requête HTTP
    const req = httpMock.expectOne('https://localhost:7117/api/Constantes');
    expect(req.request.method).toBe('GET');

    // Vérifie que withCredentials est défini à true
    expect(req.request.withCredentials).toBeTrue();

    // Simule la réponse du serveur
    req.flush(mockConstantes);
  });



  // TEST 2: addConstante()
  it('should add a constante', () => {
    service.addConstante(mockVariable).subscribe((variable) => {
      expect(variable).toEqual(mockVariable);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Constantes');
    expect(req.request.method).toBe('POST');
    req.flush(mockVariable);
  });

  // TEST 3: updateConstante()
  it('should update a constante', () => {
    const updatedVariable = { ...mockVariable, max: 10 };

    service.updateConstante(1, updatedVariable).subscribe((variable) => {
      expect(variable).toEqual(updatedVariable);
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Constantes/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedVariable);
  });

  // TEST 4: getUnites()
  it('should fetch all unites', () => {
    service.getUnites().subscribe((unites) => {
      expect(unites).toEqual([mockUnite]);
      expect(unites.length).toBe(1);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Unite');
    expect(req.request.method).toBe('GET');
    req.flush([mockUnite]);
  });
});
