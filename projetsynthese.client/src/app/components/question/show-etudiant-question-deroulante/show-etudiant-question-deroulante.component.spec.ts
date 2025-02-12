import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ShowEtudiantQuestionDeroulanteComponent } from './show-etudiant-question-deroulante.component';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { StatusService } from '../../../services/status/status.service';
import { ShowEtudiantQuestionRepondreBoutonComponent } from '../show-etudiant-question-repondre-bouton/show-etudiant-question-repondre-bouton.component';
import { of } from 'rxjs';
import { QuestionDeroulante } from '../../../models/question/question-deroulante';
import { ReponseDeroulante } from '../../../models/reponse/reponse-deroulante';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { TypeReponse } from '../../../models/reponse/reponse';
import { TypeQuestion } from '../../../models/question/question';
import { InstanceStatus, StatusActivite } from '../../../models/status';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { HttpClientModule } from '@angular/common/http';

describe('ShowEtudiantQuestionDeroulanteComponent', () => {
  let component: ShowEtudiantQuestionDeroulanteComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionDeroulanteComponent>;
  let exerciceInstanceService: jasmine.SpyObj<ExerciceInstanceService>;
  let statusService: jasmine.SpyObj<StatusService>;

  const mockReponses: ReponseDeroulante[] = [
    { $type: TypeReponse.Deroulante, id: 1, valeur: 'Option 1', positionTexte: 0, isAnswer: true },
    { $type: TypeReponse.Deroulante, id: 2, valeur: 'Option 2', positionTexte: 1, isAnswer: false },
    { $type: TypeReponse.Deroulante, id: 3, valeur: 'Option 3', positionTexte: 2, isAnswer: false }
  ];

  const mockQuestion: QuestionDeroulante = {
    $type: TypeQuestion.Deroulante,
    id: 1,
    exerciceId: 1,
    enonce: 'Question test',
    reponses: mockReponses,
    demanderDemarche: false,
    indices: [],
    reponsesUtilisateur: [],
    reponseTexte: 'Ceci est un {0} avec {1} et {2}'
  };

  const mockExerciceInstance: ExerciceInstance = {
    id: 1,
    exerciceId: 1,
    utilisateurId: "0001",
    dateGenere: new Date(),
    status: InstanceStatus.AFaire
  };

  const statusActivite: StatusActivite = {
    activiteId: 1,
    activiteStatus: InstanceStatus.EnCours,
    nbQuestionReussi: 1,
    nbQuestionTotal: 2,
    exercicesStatus: []
  };

  beforeEach(async () => {
    const exerciceServiceSpy = jasmine.createSpyObj('ExerciceInstanceService', [
      'getReponsesUtilisateur',
      'repondreQuestion'
    ]);
    const statusServiceSpy = jasmine.createSpyObj('StatusService', [
      'getActiviteStatus',
      'updateStatus'
    ]);

    await TestBed.configureTestingModule({
      declarations: [
        ShowEtudiantQuestionDeroulanteComponent,
        ShowEtudiantQuestionRepondreBoutonComponent
      ],
      imports: [FormsModule, HttpClientModule],
      providers: [
        { provide: ExerciceInstanceService, useValue: exerciceServiceSpy },
        { provide: StatusService, useValue: statusServiceSpy }
      ]
    }).compileComponents();

    exerciceInstanceService = TestBed.inject(ExerciceInstanceService) as jasmine.SpyObj<ExerciceInstanceService>;
    statusService = TestBed.inject(StatusService) as jasmine.SpyObj<StatusService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowEtudiantQuestionDeroulanteComponent);
    component = fixture.componentInstance;
    component.question = mockQuestion;
    component.exerciceInstance = mockExerciceInstance;
    component.activiteId = statusActivite.activiteId;

    exerciceInstanceService.getReponsesUtilisateur.and.returnValue(of([]));
    exerciceInstanceService.repondreQuestion.and.returnValue(of([]));
    statusService.getActiviteStatus.and.returnValue(of(statusActivite));

    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialisation', () => {
    it('devrait initialiser correctement les segments et les inputs', () => {
      expect(component.segmentsTexte.length).toBe(4);
      expect(component.positionInput.length).toBe(3);
      expect(component.reponses.length).toBe(3);
    });

    it('devrait gérer correctement le texte de réponse avec les emplacements', () => {
      // Extract plain text from SafeHtml during the test
      const plainSegments = component.segmentsTexte.map((segment) => {
        if (typeof segment === 'string') {
          return segment; // Already a string
        } else if ('changingThisBreaksApplicationSecurity' in segment) {
          // Extract plain text (specific to Angular's implementation of SafeHtml)
          return (segment as any).changingThisBreaksApplicationSecurity;
        } else {
          throw new Error('Unexpected SafeHtml structure');
        }
      })
      expect(plainSegments).toEqual(['Ceci est un ', ' avec ', ' et ', '']);
      expect(component.positionInput).toEqual([0, 1, 2]);
    });
  });

  describe('Vue Étudiant', () => {
    beforeEach(() => {
      component.apercu_exercice = false;
      fixture.detectChanges();
    });

    it('devrait récupérer les réponses pour une position spécifique', () => {
      const reponses = component.getReponseAtPosition(0);
      expect(reponses.length).toBe(1);
      expect(reponses[0]).toBe(mockReponses[0]);
    });

    it('devrait valider correctement les entrées', () => {
      component.reponses = ['', 'Option 2', ''];
      expect(component.isEntreeValide).toBeFalse();

      component.reponses = ['Option 1', 'Option 2', 'Option 3'];
      expect(component.isEntreeValide).toBeTrue();
    });
  });

  describe('Gestion des Réponses', () => {
    it('devrait gérer correctement les réponses utilisateur', fakeAsync(() => {
      const mockReponseUtilisateur: ReponseUtilisateur = {
        id: 1,
        exerciceInstanceId: 1,
        questionId: 1,
        valeur: 'Option 1',
        dateRepondu: new Date(),
        position: 0,
        isCorrect: true
      };

      const mockElement = document.createElement('input');
      mockElement.id = `reponse-${component.question.id}-0`;
      document.body.appendChild(mockElement);

      component.handleReponseUtilisateur([mockReponseUtilisateur]);
      tick();

      document.body.removeChild(mockElement);
    }));

    it('devrait trouver correctement une réponse par position', () => {
      const mockReponses: ReponseUtilisateur[] = [{
        id: 1,
        exerciceInstanceId: 1,
        questionId: 1,
        valeur: 'Option 1',
        dateRepondu: new Date(),
        position: 0,
        isCorrect: true
      }];

      const trouve = component.findReponseByPosition(mockReponses, 0);
      expect(trouve).toBeTruthy();
      expect(trouve?.valeur).toBe('Option 1');

      const nonTrouve = component.findReponseByPosition(mockReponses, 999);
      expect(nonTrouve).toBeUndefined();
    });
  });

  describe('Cycle de Vie du Composant', () => {
    it('devrait gérer correctement ngOnChanges', fakeAsync(() => {
      const mockReponses: ReponseUtilisateur[] = [{
        id: 1,
        exerciceInstanceId: 1,
        questionId: 1,
        valeur: 'Option 1',
        dateRepondu: new Date(),
        position: 0,
        isCorrect: true
      }];

      exerciceInstanceService.getReponsesUtilisateur.and.returnValue(of(mockReponses));

      component.ngOnChanges({
        exerciceInstance: {
          currentValue: mockExerciceInstance,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true
        }
      });

      tick();

      expect(exerciceInstanceService.getReponsesUtilisateur)
        .toHaveBeenCalledWith(mockExerciceInstance.id, component.question.id);
    }));

    it('devrait nettoyer les abonnements lors de la destruction', () => {
      const mockSub = jasmine.createSpyObj('Subscription', ['unsubscribe']);
      component.abonnementRepondre = mockSub;
      component.questioninstSub = mockSub;

      component.ngOnDestroy();

      expect(mockSub.unsubscribe).toHaveBeenCalledTimes(2);
    });
  });
});
