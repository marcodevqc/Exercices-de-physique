import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ShowEtudiantQuestionNumeriqueComponent } from './show-etudiant-question-numerique.component';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { LatexService } from '../../../services/mathcomputing/mathcomputing.service';
import { StatusService } from '../../../services/status/status.service';
import { ShowEtudiantQuestionRepondreBoutonComponent } from '../show-etudiant-question-repondre-bouton/show-etudiant-question-repondre-bouton.component';
import { of, throwError } from 'rxjs';
import { QuestionNumerique } from '../../../models/question/question-numerique';
import { ReponseNumerique } from '../../../models/reponse/reponse-numerique';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { By } from '@angular/platform-browser';
import { Variable } from '../../../models/variable';
import { TypeQuestion } from '../../../models/question/question';
import { TypeReponse } from '../../../models/reponse/reponse';
import { InstanceStatus, StatusActivite } from '../../../models/status';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { HttpClientModule } from '@angular/common/http';

describe('Interface ReponseNumerique', () => {
  let reponseNumerique: ReponseNumerique;

  beforeEach(() => {
    reponseNumerique = {
      $type: TypeReponse.Numerique,
      id: 1,
      valeur: '2+2',
      margeErreur: 0.1,
      chiffreApresVirgule: 2
    };
  });

  it('devrait créer un objet implémentant l\'interface ReponseNumerique', () => {
    expect(reponseNumerique).toBeDefined();
    expect(reponseNumerique.id).toBeDefined();
    expect(reponseNumerique.valeur).toBeDefined();
  });

  it('devrait gérer les propriétés optionnelles', () => {
    const reponseMinimale: ReponseNumerique = {
      $type: TypeReponse.Numerique,
      id: 2,
      valeur: '3*4',
    };
    expect(reponseMinimale.margeErreur).toBeUndefined();
    expect(reponseMinimale.chiffreApresVirgule).toBeUndefined();
  });

  it('devrait fonctionner avec les paramètres de précision décimale', () => {
    expect(reponseNumerique.chiffreApresVirgule).toBe(2);
    reponseNumerique.chiffreApresVirgule = 3;
    expect(reponseNumerique.chiffreApresVirgule).toBe(3);
  });

  it('devrait gérer la marge d\'erreur', () => {
    expect(reponseNumerique.margeErreur).toBe(0.1);
    reponseNumerique.margeErreur = 0.05;
    expect(reponseNumerique.margeErreur).toBe(0.05);
  });
});

describe('ShowEtudiantQuestionNumeriqueComponent', () => {
  let component: ShowEtudiantQuestionNumeriqueComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionNumeriqueComponent>;
  let exerciceInstanceService: jasmine.SpyObj<ExerciceInstanceService>;
  let latexService: jasmine.SpyObj<LatexService>;
  let statusService: jasmine.SpyObj<StatusService>;

  const mockReponse: ReponseNumerique = {
    $type: TypeReponse.Numerique,
    id: 1,
    valeur: '2+x',
    margeErreur: 0.1,
    chiffreApresVirgule: 2
  };

  const mockQuestion: QuestionNumerique = {
    $type: TypeQuestion.Numerique,
    id: 1,
    enonce: 'Calculer 2+x',
    reponses: [mockReponse],
    exerciceId: 0,
    demanderDemarche: false,
    indices: [],
    reponsesUtilisateur: []
  };

  const mockVariables: Variable[] = [
    { id: 1, nom: 'x', min: 1, max: 10, increment: 1 }
  ];

  const mockExerciceInstance: ExerciceInstance = {
    id: 1,
    exerciceId: 1,
    status: InstanceStatus.EnCours,
    variablesInstance: [
      { exerciceInstanceId: 1, variableId: 1, valeur: 5 }
    ],
    utilisateurId: "0001",
    dateGenere: new Date()
  };

  const statusActivite: StatusActivite = {
    activiteId: 1,
    activiteStatus: InstanceStatus.Reussi,
    nbQuestionReussi: 1,
    nbQuestionTotal: 2,
    exercicesStatus: []
  };

  beforeEach(async () => {
    const exerciceServiceSpy = jasmine.createSpyObj('ExerciceInstanceService',
      ['getReponsesUtilisateur', 'repondreQuestion']);
    const latexServiceSpy = jasmine.createSpyObj('LatexService',
      ['calculateLatex']);
    const statusServiceSpy = jasmine.createSpyObj('StatusService',
      ['getActiviteStatus', 'updateStatus']);

    await TestBed.configureTestingModule({
      declarations: [
        ShowEtudiantQuestionNumeriqueComponent,
        ShowEtudiantQuestionRepondreBoutonComponent
      ],
      imports: [FormsModule, HttpClientModule],
      providers: [
        { provide: ExerciceInstanceService, useValue: exerciceServiceSpy },
        { provide: LatexService, useValue: latexServiceSpy },
        { provide: StatusService, useValue: statusServiceSpy }
      ]
    }).compileComponents();

    exerciceInstanceService = TestBed.inject(ExerciceInstanceService) as jasmine.SpyObj<ExerciceInstanceService>;
    latexService = TestBed.inject(LatexService) as jasmine.SpyObj<LatexService>;
    statusService = TestBed.inject(StatusService) as jasmine.SpyObj<StatusService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowEtudiantQuestionNumeriqueComponent);
    component = fixture.componentInstance;
    component.question = mockQuestion;
    component.exerciceInstance = mockExerciceInstance;
    component.exercice_variables = mockVariables;
    exerciceInstanceService.getReponsesUtilisateur.and.returnValue(of([]));
    exerciceInstanceService.repondreQuestion.and.returnValue(of([]));
    latexService.calculateLatex.and.returnValue(of({
      result: "123",
      errorType: "",
      message: ""
    }));
    statusService.getActiviteStatus.and.returnValue(of(statusActivite));
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  describe('Vue de saisie étudiant', () => {
    beforeEach(() => {
      component.apercu_exercice = false;
      fixture.detectChanges();
    });

    it('devrait afficher le champ de saisie numérique', () => {
      const input = fixture.debugElement.query(By.css('input[type="number"]'));
      expect(input).toBeTruthy();
    });

    it('devrait désactiver le bouton de soumission quand le champ est vide', () => {
      const submitButton = fixture.debugElement.query(
        By.css('app-show-etudiant-question-repondre-bouton'));
      expect(submitButton.componentInstance.isDisabled).toBeTrue();
    });
  });

  describe('Mode aperçu', () => {
    beforeEach(() => {
      component.apercu_exercice = true;
      component.questionNumerique = mockQuestion;
      fixture.detectChanges();
    });

    it('devrait calculer la réponse en aperçu', fakeAsync(() => {
      component.getReponseApercu();
      tick();
      expect(latexService.calculateLatex).toHaveBeenCalled();
    }));
  });

  describe('Gestion des variables', () => {
    it('devrait créer un dictionnaire de variables correct', () => {
      const variables = component.getListVariables();
      expect(variables['x']).toBe(5);
    });

    it('devrait gérer les variables manquantes', () => {
      component.exercice_variables = [
        { id: 2, nom: 'y', min: 1, max: 10, increment: 1 }
      ];
      const variables = component.getListVariables();
      expect(variables['y']).toBeUndefined();
    });
  });

  describe('Traitement des réponses', () => {
    it('devrait gérer la soumission réussie d\'une réponse', fakeAsync(() => {
      const mockResponse: ReponseUtilisateur[] = [{
        id: 1,
        questionId: 1,
        valeur: '7',
        isCorrect: true,
        exerciceInstanceId: 0,
        dateRepondu: new Date()
      }];

      exerciceInstanceService.repondreQuestion.and.returnValue(of(mockResponse));
      component.entreUtilisateur = '7';

      component.handleRepondre();
      tick();

      expect(exerciceInstanceService.repondreQuestion).toHaveBeenCalledWith(
        mockExerciceInstance.id,
        mockQuestion.id,
        ['7']
      );

      expect(component.isBoutonRepondreVisible).toBeTrue();
    }));

    it('devrait mettre à jour l\'interface après une réponse', fakeAsync(() => {
      const mockResponse: ReponseUtilisateur[] = [{
        id: 1,
        questionId: 1,
        valeur: '7',
        isCorrect: true,
        exerciceInstanceId: 0,
        dateRepondu: new Date()
      }];

      component.handleReponseUtilisateur(mockResponse);
      tick();

      const input = document.getElementById(`reponse-${mockQuestion.id}`) as HTMLInputElement;
      expect(input.disabled).toBeFalse();
      expect(input.style.color).toBe('green');
    }));
  });

  describe('Rendu KaTex', () => {
    it('devrait gérer les expressions KaTex valides', () => {
      const mockElement = document.createElement('div');
      mockElement.id = `formula-${mockReponse.id}`;
      document.body.appendChild(mockElement);

      component.renderKatex(mockReponse);

      expect(mockElement.innerHTML).not.toContain('expression Katex invalide');
      document.body.removeChild(mockElement);
    });

    it('devrait gérer les expressions KaTex invalides', () => {
      const reponseInvalide = { ...mockReponse, valeur: '\\invalid{' };
      const mockElement = document.createElement('div');
      mockElement.id = `formula-${reponseInvalide.id}`;
      document.body.appendChild(mockElement);

      component.renderKatex(reponseInvalide);

      expect(mockElement.innerHTML).toContain('expression Katex invalide');
      document.body.removeChild(mockElement);
    });
  });

  describe('Cycle de vie du composant', () => {
    it('devrait nettoyer les abonnements à la destruction', () => {
      const mockSub = jasmine.createSpyObj('Subscription', ['unsubscribe']);
      component.abonnementRepondre = mockSub;
      component.questioninstSub = mockSub;
      component.latexSub = mockSub;

      component.ngOnDestroy();

      expect(mockSub.unsubscribe).toHaveBeenCalledTimes(3);
    });
  });
});
