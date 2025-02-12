/* eslint-disable @typescript-eslint/no-unused-vars */
import { TestBed } from '@angular/core/testing';

import { QuestionService } from './question.service';
import { HttpClient } from '@angular/common/http';
import { Question, TypeQuestion } from '../../models/question/question';
import { of } from 'rxjs';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('QuestionService', () => {
  let service: QuestionService;

  //Préparer la simulation
  let http: HttpTestingController;
  const httpClientSpy = jasmine.createSpyObj("HttpClient", ["get", "post"])
  const questions: Question[] =
    [{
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
      }];

  //Méthode appelé avant chaque test
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [QuestionService]
    });
    service = TestBed.inject(QuestionService);
    http = TestBed.inject(HttpTestingController);
  });

  //Tester les méthodes
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it("getListeQuestions devrait retourner la liste des questions", () => {
    httpClientSpy.get.and.returnValue(of(questions));
    service.getQuestions().subscribe({
      next: (data) => {
        expect(data).toEqual(questions);
      }
    });
  })

  it("getQuestion devrait retourner une question fournie par l'api grâce à un id", () => {
    //Déclaration de la question
    const question = questions[0];

    service.getQuestion(1).subscribe((exercice: Question) => {
      expect(exercice).toEqual(question)
    });

    //Vérification de la requête
    const requete = http.expectOne(`${service.apiUrl}/1`)
    expect(requete.request.method).toBe("GET");

    //Simulation de la réponse
    requete.flush(question)
  });

  // Test pour modifier une question existante
  it("modifierQuestion devrait modifier une question spécifique", () => {
    const updatedQuestion: Question = { ...questions[0], enonce: "Question modifiée" };

    service.modifierQuestion(updatedQuestion.id, updatedQuestion).subscribe(() => {
      expect().nothing(); // Aucune réponse attendue (Observable<void>)
    });

    const req = http.expectOne(`${service.apiUrl}/${updatedQuestion.id}`);
    expect(req.request.method).toBe("PUT");
    expect(req.request.body).toEqual(updatedQuestion);
    req.flush(null);
  });

  // Test pour supprimer une question
  it("supprimerQuestion devrait supprimer une question via un ID", () => {
    const idToDelete = 1;

    service.supprimerQuestion(idToDelete).subscribe(() => {
      expect().nothing(); // Aucune réponse attendue (Observable<void>)
    });

    const req = http.expectOne(`${service.apiUrl}/${idToDelete}`);
    expect(req.request.method).toBe("DELETE");
    req.flush(null);
  });

  // Test pour gérer une erreur HTTP
  it("devrait gérer une erreur HTTP correctement", () => {
    const errorMessage = "Erreur serveur";

    service.getQuestions().subscribe({
      next: () => fail("La requête aurait dû échouer"),
      error: (error) => {
        expect(error.status).toBe(500);
        expect(error.statusText).toBe("Internal Server Error");
      }
    });

    const req = http.expectOne(service.apiUrl);
    expect(req.request.method).toBe("GET");

    req.flush(errorMessage, { status: 500, statusText: "Internal Server Error" });
  });
});

