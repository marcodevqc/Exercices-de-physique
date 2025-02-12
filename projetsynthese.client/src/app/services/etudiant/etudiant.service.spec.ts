import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EtudiantService } from './etudiant.service';
import { Etudiant } from '../../models/etudiant';

describe('EtudiantService', () => {
  let service: EtudiantService;
  let httpMock: HttpTestingController;

  const mockEtudiants: Etudiant[] = [
    { id: 1, utilisateurId: "0001", numeroEtudiant: '2222', nom: 'Duval', prenom: 'Roger' },
    { id: 2, utilisateurId: "0002", numeroEtudiant: '3333', nom: 'Charest', prenom: 'Jean' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EtudiantService]
    });

    service = TestBed.inject(EtudiantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getEtudiants should return the list of etudiants', () => {
    service.getEtudiants().subscribe((data) => {
      expect(data).toEqual(mockEtudiants);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Etudiant'); // replace with the correct URL
    expect(req.request.method).toBe('GET');
    req.flush(mockEtudiants);
  });

  it('addEtudiant should add an Etudiant and return the Etudiant added/created', () => {
    const etudiant_test: Etudiant = { id: 1, utilisateurId: "0001", nom: 'Versaire', prenom: 'Annie', numeroEtudiant: '1' };

    service.addEtudiant(etudiant_test).subscribe((response) => {
      expect(response).toEqual(etudiant_test)
    })

    const requete = httpMock.expectOne(service['apiUrl']);
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body).toEqual(etudiant_test);
    requete.flush(etudiant_test);
  })
});


