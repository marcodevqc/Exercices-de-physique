import { TestBed } from '@angular/core/testing';
import { ExerciceService } from '../exercice/exercice.service'; // Corrected the import path
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { of } from 'rxjs';
import { Exercice } from '../../models/exercice'; // Adjust this path if necessary
import { TypeQuestion } from '../../models/question/question';
import { ExerciceQuestionDto } from '../../models/DTOs/exercice-question-dto';

describe('RapelleActiviteService', () => {
  let service: ExerciceService;
  let http: HttpClient;
  const httpClientSpy = jasmine.createSpyObj("HttpClient", ["get", "post", "put", "delete"]);

  const exercices: Exercice[] = [
    {
        id: 1,
        titre: "Exercice 1",
        enonce: "test 1",
        demarcheDisponible: false,
        questions: [
            {
                id: 1, enonce: "Question 1", $type: TypeQuestion.Choix, demanderDemarche: false,
                exerciceId: 0,
                indices: [],
                reponsesUtilisateur: []
            },
            {
                id: 2, enonce: "Question 2", $type: TypeQuestion.Choix, demanderDemarche: false,
                exerciceId: 0,
                indices: [],
                reponsesUtilisateur: []
            }
        ],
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
        titre: "Exercice 1",
        enonce: "test 2",
        demarcheDisponible: false,
        questions: [
            {
                id: 1, enonce: "Question 1", $type: TypeQuestion.Choix, demanderDemarche: false,
                exerciceId: 0,
                indices: [],
                reponsesUtilisateur: []
            },
            {
                id: 2, enonce: "Question 2", $type: TypeQuestion.Choix, demanderDemarche: false,
                exerciceId: 0,
                indices: [],
                reponsesUtilisateur: []
            }
        ],
        auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        activiteId: 0,
        isPublique: false,
      auteur: {
        id: 1, nom: 'Anthony', prenom: 'Marc',
        noEnseignant: '1'
      }
    }
  ];

  const exercice: Exercice = {
      id: 1,
      titre: "Exercice 3",
      enonce: "test 1",
      demarcheDisponible: false,
      questions: [
          {
              id: 1, enonce: "Question 1", $type: TypeQuestion.Choix, demanderDemarche: false,
              exerciceId: 0,
              indices: [],
              reponsesUtilisateur: []
          }
      ],
      auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
      activiteId: 0,
      isPublique: false,
    auteur: {
      id: 1, nom: 'Anthony', prenom: 'Marc',
      noEnseignant: '1'
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useValue: httpClientSpy }
      ]
    });
    service = TestBed.inject(ExerciceService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it("getExercices should return the list of exercices", () => {
    httpClientSpy.get.and.returnValue(of(exercices));
    service.getExercices().subscribe({
      next: (data: Exercice[]) => { // Explicit typing for 'data'
        expect(data).toEqual(exercices);
      }
    });
  });

  it("getExercice devrait retourner un exercice", (done) => {
    // Arrange
    const id = 1;
    const expectedUrl = `${service['apiUrl']}/${id}`;
    const expectedOptions = {
      headers: jasmine.any(HttpHeaders),
      withCredentials: true
    };

    httpClientSpy.get.and.returnValue(of(exercice));

    // Act & Assert
    service.getExercice(id).subscribe({
      next: (reponse) => {
        expect(reponse).toEqual(exercice);
        expect(httpClientSpy.get).toHaveBeenCalledWith(expectedUrl, expectedOptions);
        done();
      },
      error: (error) => {
        done.fail(error);
      }
    });
  });


  it("ajouterExercice should add a new exercice", () => {
    const exerciceDto = { exercice: exercice };
    const expectedUrl = service['apiUrl'];
    const expectedBody = { exercice: exercice, listeQuestions: undefined };
    const expectedOptions = { withCredentials: true };

    httpClientSpy.post.and.returnValue(of(exerciceDto));

    service.ajouterExercice(exercice).subscribe({
      next: (data: ExerciceQuestionDto) => {
        expect(data).toEqual(exerciceDto);
      }
    });

    // Vérifiez l'appel à HttpClient.post
    expect(httpClientSpy.post).toHaveBeenCalledWith(
      expectedUrl,
      expectedBody,
      expectedOptions
    );
  });

  it("modifierExercice should modify an existing exercice", () => {
    const id = 1;
    const expectedUrl = `${service['apiUrl']}/${id}`;
    const expectedBody = { exercice: exercice, listeQuestions: undefined };
    const expectedOptions = { withCredentials: true };

    // Mock la méthode put
    httpClientSpy.put.and.returnValue(of(void 0));

    // Appel du service
    service.modifierExercice(id, exercice).subscribe({
      next: () => {
        // Vérification de l'appel à HttpClient.put
        expect(httpClientSpy.put).toHaveBeenCalledWith(
          expectedUrl,
          expectedBody,
          expectedOptions
        );
      }
    });
  });


  it("supprimerExercice should delete an exercice", () => {
    const id = 1;
    httpClientSpy.delete.and.returnValue(of(void 0));
    service.supprimerExercice(id).subscribe({
      next: () => {
        expect(httpClientSpy.delete).toHaveBeenCalledWith(`${service['apiUrl']}/${id}`, { withCredentials: true });
      }
    });
  });
});

