import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EnseignantService } from './enseignant.service';
import { Enseignant } from '../../models/enseignant'; // Adjust the path as needed

describe('EnseignantService', () => {
  let service: EnseignantService;
  let httpMock: HttpTestingController;

  // Mock data
  const mockEnseignant: Enseignant[] = [
    { id: 1, nom: 'Professeur', prenom: 'X', noEnseignant: '1' },
    { id: 2, nom: 'Professeur', prenom: 'Y', noEnseignant: '2' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EnseignantService]
    });

    service = TestBed.inject(EnseignantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Ensure no outstanding requests
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getEnseignants should return the list of enseignants', () => {
    service.getEnseignants().subscribe((data) => {
      expect(data).toEqual(mockEnseignant);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Enseignant'); // Change to HTTPS
    expect(req.request.method).toBe('GET');
    req.flush(mockEnseignant);
  });

  it('updateEnseignant devrait mettre à jour un enseignant et retourner l\'object mis à jour', () => {
    const updatedEnseignant: Enseignant = { id: 1, nom: 'Professeur', prenom: 'X', noEnseignant: '1' };

    // Appel de la méthode de mise à jour
    service.updateEnseignant(1, updatedEnseignant).subscribe((data) => {
      expect(data).toEqual(updatedEnseignant);  // Vérifie que la réponse est correcte
    });

    // Vérification de la requête HTTP
    const req = httpMock.expectOne('https://localhost:7117/api/Enseignant/1');  // URL de la requête PUT
    expect(req.request.method).toBe('PUT');  // Vérifie que la méthode HTTP est bien PUT
    expect(req.request.body).toEqual(updatedEnseignant);  // Vérifie que le corps de la requête est correct

    // Simulation de la réponse avec l'objet mis à jour
    req.flush(updatedEnseignant);  // Simule la réponse du serveur avec les données mises à jour
  });

});
