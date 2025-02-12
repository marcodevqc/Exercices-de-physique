import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ShowEtudiantQuestionChoixComponent } from './show-etudiant-question-choix.component';
import { TypeQuestion } from '../../../models/question/question';
import { QuestionChoix } from '../../../models/question/question-choix';
import { ShowEtudiantQuestionRepondreBoutonComponent } from '../show-etudiant-question-repondre-bouton/show-etudiant-question-repondre-bouton.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { StatusService } from '../../../services/status/status.service';
import { of } from 'rxjs';
import { ReponseChoix } from '../../../models/reponse/reponse-choix';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { StatusActivite, InstanceStatus } from '../../../models/status';

const questionMock: QuestionChoix = {
  $type: TypeQuestion.Choix,
  id: 1,
  enonce: "Question test?",
  exerciceId: 12,
  demanderDemarche: false,
  reponses: [
    { id: 1, valeur: "Réponse 1", position: 1 },
    { id: 2, valeur: "Réponse 2", position: 2 },
    { id: 3, valeur: "Réponse 3", position: 3 }
  ] as ReponseChoix[],
  indices: [],
  reponsesUtilisateur: []
};

describe('ShowEtudiantQuestionChoixComponent', () => {
  let component: ShowEtudiantQuestionChoixComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionChoixComponent>;
  let mockExerciceInstanceService: jasmine.SpyObj<ExerciceInstanceService>;
  let mockStatusService: jasmine.SpyObj<StatusService>;

  const statusActivite: StatusActivite = {
    activiteId: 1,
    activiteStatus: InstanceStatus.EnCours,
    nbQuestionReussi: 1,
    nbQuestionTotal: 2,
    exercicesStatus: []
  };

  beforeEach(async () => {
    mockExerciceInstanceService = jasmine.createSpyObj('ExerciceInstanceService', ['repondreQuestion', 'getReponsesUtilisateur']);
    mockStatusService = jasmine.createSpyObj('StatusService', ['getActiviteStatus', 'updateStatus']);

    await TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule],
      declarations: [
        ShowEtudiantQuestionChoixComponent,
        ShowEtudiantQuestionRepondreBoutonComponent
      ],
      providers: [
        { provide: ExerciceInstanceService, useValue: mockExerciceInstanceService },
        { provide: StatusService, useValue: mockStatusService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowEtudiantQuestionChoixComponent);
    component = fixture.componentInstance;
    component.question = questionMock;
    component.exerciceInstance = { id: 1 } as ExerciceInstance;

    mockExerciceInstanceService.repondreQuestion.and.returnValue(of([
      { id: 1, exerciceInstanceId: 1, questionId: 1, valeur: "Réponse 1", isCorrect: true, dateRepondu: new Date() }
    ]));
    mockExerciceInstanceService.getReponsesUtilisateur.and.returnValue(of([]));
    mockStatusService.getActiviteStatus.and.returnValue(of(statusActivite));

    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait initialiser les réponses dans le bon ordre', () => {
    component.ngOnInit();
    expect(component.reponseOrdre.length).toBe(3);
    expect(component.reponseOrdre[0].position).toBe(1);
    expect(component.reponseOrdre[1].position).toBe(2);
    expect(component.reponseOrdre[2].position).toBe(3);
  });

  it('devrait mettre à jour la valeur sélectionnée quand une option est choisie', () => {
    component.onOptionSelected('Réponse 1');
    expect(component.valeurSelectionner).toBe('Réponse 1');
  });

  it('ne devrait pas soumettre quand aucune option n\'est sélectionnée', async () => {
    component.valeurSelectionner = '';
    await component.handleRepondre();
    expect(mockExerciceInstanceService.repondreQuestion).not.toHaveBeenCalled();
  });

  it('devrait appliquer les changements visuels lors de la réception des réponses utilisateur', () => {
    const input = document.createElement('input');
    input.id = `reponse-${questionMock.id}-1`;
    const label = document.createElement('label');
    label.id = `label-reponse-${questionMock.id}-1`;
    document.body.appendChild(input);
    document.body.appendChild(label);

    component.appliquerChangementsAffichage({
      id: 1,
      exerciceInstanceId: 1,
      questionId: 1,
      valeur: 'Réponse 1',
      isCorrect: true,
      dateRepondu: new Date()
    });

    expect(component.isBoutonRepondreVisible).toBeTrue();

    document.body.removeChild(input);
    document.body.removeChild(label);
  });

  it('devrait gérer correctement les changements dans ngOnChanges', () => {
    const mockReponses = [{
      id: 1,
      exerciceInstanceId: 1,
      questionId: 1,
      valeur: 'Réponse 1',
      isCorrect: true,
      dateRepondu: new Date()
    }];

    mockExerciceInstanceService.getReponsesUtilisateur.and.returnValue(of(mockReponses));

    component.ngOnChanges({
      exerciceInstance: {
        currentValue: { id: 1 },
        firstChange: true,
        previousValue: undefined,
        isFirstChange: () => true
      }
    });

    expect(mockExerciceInstanceService.getReponsesUtilisateur)
      .toHaveBeenCalledWith(1, questionMock.id);
  });
});
