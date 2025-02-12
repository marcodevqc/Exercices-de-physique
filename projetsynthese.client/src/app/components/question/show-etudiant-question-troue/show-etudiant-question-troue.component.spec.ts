import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ShowEtudiantQuestionTroueComponent } from './show-etudiant-question-troue.component';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { StatusService } from '../../../services/status/status.service';
import { of } from 'rxjs';
import { QuestionTroue } from '../../../models/question/question-troue';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { StatusActivite, InstanceStatus } from '../../../models/status';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { ShowEtudiantQuestionRepondreBoutonComponent } from '../show-etudiant-question-repondre-bouton/show-etudiant-question-repondre-bouton.component';

describe('ShowEtudiantQuestionTroueComponent', () => {
  let component: ShowEtudiantQuestionTroueComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionTroueComponent>;
  let exerciceInstanceService: jasmine.SpyObj<ExerciceInstanceService>;
  let statusService: jasmine.SpyObj<StatusService>;

  const statusActivite: StatusActivite = {
    activiteId: 1,
    activiteStatus: InstanceStatus.EnCours,
    nbQuestionReussi: 1,
    nbQuestionTotal: 2,
    exercicesStatus: []
  };

  beforeEach(async () => {
    const exerciceInstanceSpy = jasmine.createSpyObj('ExerciceInstanceService', ['getReponsesUtilisateur', 'repondreQuestion']);
    const statusServiceSpy = jasmine.createSpyObj('StatusService', ['getActiviteStatus', 'updateStatus']);

    await TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule],
      declarations: [ShowEtudiantQuestionTroueComponent, ShowEtudiantQuestionRepondreBoutonComponent],
      providers: [
        { provide: ExerciceInstanceService, useValue: exerciceInstanceSpy },
        { provide: StatusService, useValue: statusServiceSpy }
      ]
    }).compileComponents();

    exerciceInstanceService = TestBed.inject(ExerciceInstanceService) as jasmine.SpyObj<ExerciceInstanceService>;
    statusService = TestBed.inject(StatusService) as jasmine.SpyObj<StatusService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowEtudiantQuestionTroueComponent);
    component = fixture.componentInstance;

    component.question = {
      id: 1,
      reponseTexte: 'Ceci est un {1} avec des {2} à compléter.',
      type: 'troue'
    } as unknown as QuestionTroue;

    component.exerciceInstance = {
      id: 1
    } as ExerciceInstance;

    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait initialiser correctement les segments et les champs de saisie', () => {
    const plainSegments = component.segmentsTexte.map((segment) => {
      if (typeof segment === 'string') {
        return segment; 
      } else if ('changingThisBreaksApplicationSecurity' in segment) {
        // Extract plain text (specific to Angular's implementation of SafeHtml)
        return (segment as any).changingThisBreaksApplicationSecurity;
      } else {
        throw new Error('Unexpected SafeHtml structure');
      }
    });

    // Test assertions
    expect(plainSegments).toEqual(['Ceci est un ', ' avec des ', ' à compléter.']);
    expect(component.positionInput).toEqual([1, 2]);
    expect(component.reponses).toEqual(['', '']);
  });

  describe('Gestion des réponses utilisateur', () => {
    it('devrait gérer correctement les réponses soumises', fakeAsync(() => {
      const mockReponses: ReponseUtilisateur[] = [
        {
          position: 1,
          valeur: 'texte',
          isCorrect: true,
          id: 0,
          exerciceInstanceId: 0,
          questionId: 0,
          dateRepondu: new Date()
        },
        {
          position: 2,
          valeur: 'trous',
          isCorrect: false,
          id: 0,
          exerciceInstanceId: 0,
          questionId: 0,
          dateRepondu: new Date()
        }
      ];

      exerciceInstanceService.repondreQuestion.and.returnValue(of(mockReponses));
      statusService.getActiviteStatus.and.returnValue(of(statusActivite));

      const input1 = document.createElement('input');
      input1.id = 'reponse-1-1';
      const input2 = document.createElement('input');
      input2.id = 'reponse-1-2';
      document.body.appendChild(input1);
      document.body.appendChild(input2);

      component.reponses = ['texte', 'trous'];

      component.handleRepondre();
      tick();

      expect(component.isBoutonRepondreVisible).toBeTrue();

      document.body.removeChild(input1);
      document.body.removeChild(input2);
    }));
  });

  describe('Validation des entrées', () => {
    it('devrait valider correctement les entrées utilisateur', () => {
      component.reponses = ['', ''];
      expect(component.isEntreeValide).toBeFalse();

      component.reponses = ['  ', 'test'];
      expect(component.isEntreeValide).toBeFalse();

      component.reponses = ['texte', 'trous'];
      expect(component.isEntreeValide).toBeTrue();
    });

    it('devrait trouver correctement une réponse par position', () => {
      const mockReponses: ReponseUtilisateur[] = [{
        position: 1,
        valeur: 'test',
        isCorrect: true,
        id: 1,
        exerciceInstanceId: 1,
        questionId: 1,
        dateRepondu: new Date()
      }];

      const reponse = component.findReponseByPosition(mockReponses, 1);
      expect(reponse).toBeTruthy();
      expect(reponse?.valeur).toBe('test');

      const reponseInexistante = component.findReponseByPosition(mockReponses, 999);
      expect(reponseInexistante).toBeUndefined();
    });
  });

  describe('Cycle de vie du composant', () => {
    it('devrait nettoyer les abonnements lors de la destruction', () => {
      const mockSub = jasmine.createSpyObj('Subscription', ['unsubscribe']);
      component.abonnementRepondre = mockSub;

      component.ngOnDestroy();

      expect(mockSub.unsubscribe).toHaveBeenCalled();
    });
  });
});
