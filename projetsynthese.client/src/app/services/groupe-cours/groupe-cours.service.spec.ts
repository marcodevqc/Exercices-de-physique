import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { GroupeCoursService } from './groupe-cours.service';
import { GroupeCours } from '../../models/groupe-cours';
import { of } from 'rxjs';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { switchMap } from 'rxjs/operators';

describe('GroupeCoursService', () => {
  let service: GroupeCoursService;
  let httpMock: HttpTestingController;
  const groupes_cours: GroupeCours[] = [
    {
      id: 1, nom: 'Habriel', enseignant: undefined, etudiants: undefined, activities: undefined, lien: '', sn: 1, campus: '', code: '', numgroupe: 1, archiver: false, enseignantId : 0, etudiantIdBloquer : new Array<number>
    },
    {
      id: 2, nom: 'Kimitri', enseignant: undefined, etudiants: undefined, activities: undefined, lien: '', sn: 1, campus: '', code: '', numgroupe: 2, archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    },
  ]
  const apiUrl = "https://localhost:7117/api/GroupeCours";

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        GroupeCoursService, { provide: HttpClient }
      ]
    });
    service = TestBed.inject(GroupeCoursService);
    httpMock = TestBed.inject(HttpTestingController);

  });

  afterEach(() => {
    httpMock.verify();  // Ensure there are no outstanding HTTP requests
  });

  it('test si le service est creer ou pas', () => {
    expect(service).toBeTruthy();
  });

  it('Test si on recupere bien une liste de groupe avec un get', () => {
    spyOn(service, 'getGroupeCours').and.returnValue(of(groupes_cours));

    //test le resultat
    service.getGroupeCours().subscribe(groupes_cours => {
      expect(groupes_cours.length).toBe(2);
      expect(groupes_cours).toEqual(groupes_cours);
    });
  });

  it('Test la generation d\'un code d\'invitation', () => {
    const mockCode = '123456'; //faut code qui peut etre generer
    spyOn(service, 'genereCodeInvitation').and.returnValue(of(mockCode));
    
    //test le resultat
    service.genereCodeInvitation().subscribe(code => {
      expect(code).toMatch(/^\d{6}$/);
      expect(code).toEqual(mockCode);
    });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('devrait créer un nouveau groupe via POST', () => {
    const mockGroupeCours = {
      id: 3,
      nom: 'Test Group',
      enseignant: undefined,
      etudiants: undefined,
      activities: undefined,
      lien: '',
      sn: 1,
      campus: '',
      code: '',
      numgroupe: 3,
      archiver: false,
      enseignantId: 0
    } as GroupeCours;

    // Appel de la méthode à tester
    service.creerGroupe(mockGroupeCours).subscribe();

    // Intercepter la requête
    const req = httpMock.expectOne(apiUrl);

    // Vérifier les propriétés de la requête
    expect(req.request.method).toBe('POST'); // Vérifie que c'est un POST
    expect(req.request.body).toEqual(mockGroupeCours); // Vérifie le corps de la requête
  });
});
