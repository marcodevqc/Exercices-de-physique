import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ExerciceCarteComponent } from './exercice-carte.component';
import { BadgeNumeroterComponent } from '../../assets/badge-numeroter/badge-numeroter.component';
import { QuestionCarteAjoutQuestionComponent } from '../../question/question-carte-ajout-question/question-carte-ajout-question.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { QuestionService } from '../../../services/question/question.service';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { of, throwError } from 'rxjs';
import { Question, TypeQuestion } from '../../../models/question/question';
import { Exercice } from '../../../models/exercice';
import { ChangeDetectionStrategy } from '@angular/core';

describe('ExerciceCarteComponent', () => {
  let component: ExerciceCarteComponent;
  let fixture: ComponentFixture<ExerciceCarteComponent>;
  let questionService: jasmine.SpyObj<QuestionService>;

  const mockQuestions: Question[] =
    [{
      id: 1, enonce: "Question 1", $type: TypeQuestion.Choix, demanderDemarche: false,
      exerciceId: 1,
      indices: [],
      reponsesUtilisateur: []
    },
    {
      id: 2, enonce: "Question 2", $type: TypeQuestion.Choix, demanderDemarche: false,
      exerciceId: 1,
      indices: [],
      reponsesUtilisateur: []
    }];

  const mockExercice: Exercice = {
    id: 1,
    titre: 'Test Exercice',
    enonce: 'Test enonce',
    questions: mockQuestions,
    activiteId: 1,
    variables: [],
    auteurUtilisateurId: 'xxxxxxxxxx',
    auteur: {
      id: 1,
      utilisateurId: "test-id",
      noEnseignant: "test",
      nom: "Test",
      prenom: "User"
    },
    isPublique: false,
    demarcheDisponible: false
  };

  beforeEach(async () => {
    const questionServiceSpy = jasmine.createSpyObj('QuestionService', ['getQuestions']);
    questionServiceSpy.getQuestions.and.returnValue(of(mockQuestions));

    await TestBed.configureTestingModule({
      declarations: [ExerciceCarteComponent, BadgeNumeroterComponent, QuestionCarteAjoutQuestionComponent],
      imports: [
        HttpClientTestingModule,
        NgbAccordionModule
      ],
      providers: [
        { provide: QuestionService, useValue: questionServiceSpy }
      ]
    })
      .overrideComponent(ExerciceCarteComponent, {
        set: { changeDetection: ChangeDetectionStrategy.Default }
      })
      .compileComponents();

    questionService = TestBed.inject(QuestionService) as jasmine.SpyObj<QuestionService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExerciceCarteComponent);
    component = fixture.componentInstance;
    component.exercice = mockExercice;
    component.numero = 1;
  });

  // Test création du component
  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  // Test l'initialisation avec les bonnes propriétés
  it('devrais initialiser input avec les bonnes propriétés', () => {
    fixture.detectChanges();
    expect(component.exercice).toBe(mockExercice);
    expect(component.numero).toBe(1);
  });

  // Test le filtrage des questions
  it('devrais filtrer les question par id Oninit', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    expect(questionService.getQuestions).toHaveBeenCalled();
    expect(component.questions.length).toBe(2);
    expect(component.questions.every(q => q.exerciceId === mockExercice.id)).toBeTrue();
  }));

  // Test la validation et les erreurs
  it('devrais valider et les erreurs', fakeAsync(() => {
    const errorMsg = 'Error fetching questions';
    spyOn(console, 'log');
    questionService.getQuestions.and.returnValue(throwError(() => new Error(errorMsg)));

    fixture.detectChanges();
    tick();

    expect(console.log).toHaveBeenCalledWith('Erreur pour le service exercice. ', jasmine.any(Error));
  }));

  // Test le désabonnement
  it('devrais se désabonnement onDestroy', () => {
    fixture.detectChanges();
    const unsubscribeSpy = spyOn(component['getQuestionsSub']!, 'unsubscribe');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  // Test les lettres des nombres
  it('devrais avoir les bonnes lettres pour le nombre', () => {
    fixture.detectChanges();
    expect(component.getLettre(1)).toBe('b');
    expect(component.getLettre(2)).toBe('c');
    expect(component.getLettre(27)).toBe('ab');
  });

  // Test le titre des exercices est affiché
  it('devrais afficher le titre de lexercice', () => {
    fixture.detectChanges();
    const titleElement = fixture.nativeElement.querySelector('.exercice-carte-enonce');
    expect(titleElement.textContent).toContain(mockExercice.titre);
  });

  // Test le nombre de question
  it('devrais afficher le bon nombre de questions', () => {
    fixture.detectChanges();
    const questionsCountElement = fixture.nativeElement.querySelector('.text-black');
    expect(questionsCountElement.textContent).toContain('Questions:2');
  });

  // Test le message si aucune question est disponible
  it('devrais afficher "Aucune question" quand aucune question est disponible', fakeAsync(() => {
    questionService.getQuestions.and.returnValue(of([]));
    fixture.detectChanges();
    tick();

    const emptyMessage = fixture.nativeElement.querySelector('.text-secondary');
    expect(emptyMessage.textContent).toContain('Aucune question');
  }));
});
