import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExerciceService } from './exercice.service'; // Ajustez le chemin si nécessaire
import { Exercice } from '../../models/exercice';
import { Question, TypeQuestion } from '../../models/question/question'; // Ajustez le chemin si nécessaire
import { ExerciceQuestionDto } from '../../models/DTOs/exercice-question-dto';

describe('ExerciceService', () => {
  let service: ExerciceService;
  let httpMock: HttpTestingController;

  // Données simulées
  const mockQuestions: Question[] = [
    {
        id: 1,
        enonce: "Comment caluclez le module de la force",
        exerciceId: 1,
        $type: TypeQuestion.Choix,
        demanderDemarche: false,
        indices: [],
        reponsesUtilisateur: []
    },
    {
        id: 2,
        enonce: "Calculez l'angle du vecteur",
        exerciceId: 1,
        $type: TypeQuestion.Numerique,
        demanderDemarche: false,
        indices: [],
        reponsesUtilisateur: []
    }
  ];

  const mockExercices: Exercice[] = [
    {
        id: 1,
        titre: "Exercices sur les vecteurs Force",
      enonce: "Trouver le vecteur Force qui possède les composantes suivants.",
        demarcheDisponible: false,
        questions: mockQuestions,
        auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        activiteId: 0,
        isPublique: false,
      auteur: {
        id: 1, nom: 'Anthony', prenom: 'Marc',
        noEnseignant: '1'
      }
    },
    {
        id: 2,
        titre: "Exercices sur la vitesse",
        enonce: "Un oiseau volant vers l'est parcourt 100m à 10m/s. Il fait ensuite demi-tour et vole pendant 15g à 20m/s",
        demarcheDisponible: true,
        questions: [],
        auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        activiteId: 0,
        isPublique: false,
      auteur: {
        id: 1, nom: 'Anthony', prenom: 'Marc',
        noEnseignant: '1'
      }
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ExerciceService]
    });
    service = TestBed.inject(ExerciceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Assurez-vous qu'il n'y a pas de requêtes HTTP en attente
  });

  it('devrait être créé', () => {
    expect(service).toBeTruthy();
  });

  it('getExercices devrait retourner la liste des exercices', () => {
    service.getExercices().subscribe((data: Exercice[]) => {
      expect(data).toEqual(mockExercices);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Exercice');
    expect(req.request.method).toBe('GET');
    req.flush(mockExercices); // Simuler la réponse
  });

  it('getExercice devrait retourner un seul exercice', (done) => {
    const id = 1;
    const mockExercice = mockExercices[0];

    service.getExercice(id).subscribe({
      next: (data: Exercice) => {
        expect(data).toEqual(mockExercice);
        done();
      },
      error: (error) => {
        done.fail(error);
      }
    });

    const req = httpMock.expectOne(request =>
      request.url === `https://localhost:7117/api/Exercice/${id}` &&
      request.method === 'GET'
    );

    req.flush(mockExercice);
  });

  it('ajouterExercice devrait ajouter un nouvel exercice', () => {
    const newExercice: Exercice = {
        id: 3,
        titre: "Exercice de poule",
        enonce: "Nouvel Exercice",
        demarcheDisponible: true,
        questions: [],
        auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        activiteId: 0,
        isPublique: false,
      auteur: {
        id: 1,
        nom: 'Anthony',
        prenom: 'Marc',
        noEnseignant: '1'
      }
    };

    const expectedUrl = 'https://localhost:7117/api/Exercice';
    const expectedBody = { exercice: newExercice, listeQuestions: undefined };
    const expectedOptions = { withCredentials: true };

    service.ajouterExercice(newExercice).subscribe((data: ExerciceQuestionDto) => {
      expect(data).toBeTruthy();
    });

    const req = httpMock.expectOne(expectedUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(expectedBody);
    expect(req.request.withCredentials).toBeTrue();
    req.flush({ exercice: newExercice });
  });

  it('modifierExercice devrait mettre à jour un exercice existant', () => {
    const updatedExercice: Exercice = { ...mockExercices[0], enonce: 'Exercice Mis à Jour' };

    service.modifierExercice(1, updatedExercice).subscribe(() => {
      expect().nothing(); // Aucun corps de réponse attendu
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Exercice/${updatedExercice.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ exercice: updatedExercice, listeQuestions: undefined });
    expect(req.request.withCredentials).toBeTrue();
    req.flush(null); // Simuler une réponse vide
  });

  it('supprimerExercice devrait supprimer un exercice', () => {
    const id = 1;

    service.supprimerExercice(id).subscribe(() => {
      expect().nothing(); // Aucun corps de réponse attendu
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Exercice/${id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); // Simuler une réponse vide
  });

  it('lierExerciceAActivite devrait faire une requête POST pour lier un exercice à une activité', () => {
    const idExercice = 1;
    const idActivite = 2;

    service.lierExerciceAActivite(idExercice, idActivite).subscribe(() => {
      expect().nothing();
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Exercice/${idExercice}/lier-activite/${idActivite}`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });

  it('detacherExerciceDActivite devrait faire une requête POST pour dissocier un exercice d\'une activité', () => {
    const idExercice = 1;
    const idActivite = 2;

    service.detacherExerciceDActivite(idExercice, idActivite).subscribe(() => {
      expect().nothing();
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Exercice/${idExercice}/dissocier-activite/${idActivite}`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });
});

