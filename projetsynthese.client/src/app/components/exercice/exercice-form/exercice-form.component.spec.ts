import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ExerciceFormComponent } from './exercice-form.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'; // Importation de CUSTOM_ELEMENTS_SCHEMA pour gérer les éléments personnalisés
import { Indice } from '../../../models/indice';
import { TypeQuestion } from '../../../models/question/question';
import { Variable } from '../../../models/variable';
import { AuthService } from '../../../services/auth/auth.service';
import { KeyboardLatexComponent } from '../../assets/keyboard-latex/keyboard-latex.component';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component';
import { By } from '@angular/platform-browser';

const mockAuthService = {
  getUserInfo: jasmine.createSpy('getUserInfo').and.returnValue(of({
    id: 'test-id',
    nom: 'Test',
    prenom: 'User',
    role: 'Enseignant'
  }))
};
// Création d'un mock (faux service) pour ExerciceService
const mockExerciceService = jasmine.createSpyObj('ExerciceService', [
  'getExercice',
  'modifierExercice',
  'ajouterExercice',
  'getProchainNumeroExercice'
]);
const mockExercice = {
  id: 1,
  titre: 'Trouver le vecteur Force qui possède les composantes suivants.',
  enonce: 'Calculez le module de la force',
  questions: [],
  activiteId: 1,
  variables: [],
  auteurUtilisateurId: 'xxxxxxxxxxxxxx',
  auteur: {
    id: 1,
    utilisateurId: "test-id",
    noEnseignant: "test",
    nom: "Test",
    prenom: "User"
  },
  isPublique: false,
  demarcheDisponible: false,
  numeroExercice: 1
};
mockExerciceService.getExercice.and.returnValue(of(mockExercice));
mockExerciceService.ajouterExercice.and.returnValue(of(mockExercice));
mockExerciceService.modifierExercice.and.returnValue(of(mockExercice));
mockExerciceService.getProchainNumeroExercice.and.returnValue(of(1)); 


describe('ExerciceFormComponent - Indices', () => {
  let component: ExerciceFormComponent;
  let fixture: ComponentFixture<ExerciceFormComponent>;
  let mockRouter: any;

  beforeEach(async () => {
    mockRouter = { navigate: jasmine.createSpy('navigate'), url: '/enseignant/exercice/modifier/1' };
    await TestBed.configureTestingModule({
      declarations: [ExerciceFormComponent], // Déclaration du composant à tester
      imports: [
        FormsModule, // Pour le support des formulaires dans les tests
        HttpClientTestingModule, // Pour simuler les requêtes HTTP
        RouterTestingModule // Pour simuler la navigation entre les routes
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA], // Ajout de CUSTOM_ELEMENTS_SCHEMA pour ignorer les éléments personnalisés non reconnus comme app-rich-text-box
      providers: [
        { provide: ExerciceService, useValue: mockExerciceService }, // Fourniture du faux service
        { provide: Router, useValue: mockRouter },
        { provide: AuthService, useValue: mockAuthService },
        {
          provide: ActivatedRoute, // Simulation de la route activée avec des paramètres fictifs
          useValue: {
            paramMap: of({
              get: (key: string) => {
                // Retourne ici un ID fictif ou `null` selon le scénario de test
                return key === 'id' ? '1' : null; // Modifie selon le besoin
              }
            }),
            queryParamMap: of({
              get: (key: string) => (key === 'redirectTo' ? 'mesgroupes' : ''),
            }), //test si on est rediriger
            params: of({}),
            url: of([])
          }
        }
      ]
    }).compileComponents();

    // Création du composant et initialisation de son instance
    fixture = TestBed.createComponent(ExerciceFormComponent);
    component = fixture.componentInstance;
    component.modeModifier = false;
    fixture.detectChanges(); // Déclenchement de la détection des changements pour appliquer les valeurs initiales
  });

  // Test du component par défaut
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('devrais initialiser avec des valeurs par défaut', () => {
    expect(component.titre).toBe('');
    expect(component.variables).toEqual([]);
    expect(component.liste_ajout_question).toEqual([]);
    expect(component.submitted).toBeFalse();
  });

  // Test gestion des variables
  describe('Gestion Variable', () => {
    it('devrais ajouter une variable valide', () => {
      // Arrange
      component.newVarNom = 'testVar';
      component.newVarMin = 1;
      component.newVarMax = 10;
      component.newVarIncrement = 1;
      component.newVarUnite = 'm';

      // Act
      component.ajouterVariable();

      // Assert
      expect(component.variables.length).toBe(1);
      expect(component.variables[0]).toEqual({
        nom: 'testVar',
        min: 1,
        max: 10,
        increment: 1,
        unite: 'm',
        excludeRanges: []
      });
    });

    it('devrais pas ajouter une variable invalide', () => {
      // Arrange
      component.newVarNom = '';
      component.newVarMin = 10;
      component.newVarMax = -1;
      component.newVarIncrement = 1;
      component.newVarUnite = '';

      // Act
      component.ajouterVariable();

      // Assert
      expect(component.variables.length).toBe(0);
      expect(component.errors.nom).toBeTruthy();
      expect(component.errors.min).toBeTruthy();
      expect(component.errors.unite).toBeTruthy();
    });

    it('devrais supprimer une variable', () => {
      // Arrange
      const testVariable: Variable = {
        nom: 'testVar',
        min: 1,
        max: 10,
        increment: 1,
        unite: 'm'
      };
      component.variables = [testVariable];

      // Act
      component.supprimerVariable(testVariable);

      // Assert
      expect(component.variables.length).toBe(0);
    });
  });

  // Test gestion des questions
  describe('Gestion Question', () => {
    it('devrais ajouter une nouvelle question', () => {
      // Act
      component.ajoutQuestion();

      // Assert
      expect(component.liste_ajout_question.length).toBe(1);
      expect(component.liste_ajout_question[0].$type).toBe(TypeQuestion.Vide);
    });

    it('devrais ajouter plusieurs questions', () => {
      // Act
      component.ajoutQuestion();
      component.ajoutQuestion();
      component.ajoutQuestion();

      // Assert
      expect(component.liste_ajout_question.length).toBe(3);
    });
  });

  // Test submission du formulaire
  describe('Submission formulaire', () => {
    it('devrais valider les champs avant la submission', () => {
      // Arrange
      component.titre = '';
      component.editorContent = '';

      // Act
      component.onSubmit();

      // Assert
      expect(component.errorsForm.titre).toBeTrue();
      expect(component.errorsForm.enonce).toBeTrue();
    });

    it('devrais appeler la méthode ajouterExercice pour ajouter un exercice', (done) => {
      // Configuration
      component.titre = 'Nouvel exercice';
      component.editorContent = 'Contenu de test';
      component.activiteId = 1;

      // Action
      component.onSubmit();

      // Vérification
      setTimeout(() => {
        expect(mockAuthService.getUserInfo).toHaveBeenCalled();
        expect(mockExerciceService.ajouterExercice).toHaveBeenCalledWith(
          jasmine.objectContaining({
            titre: 'Nouvel exercice',
            enonce: 'Contenu de test',
            activiteId: 1,
            auteurUtilisateurId: 'test-id'
          }),
          []
        );
        done();
      });
    });
  });

  // Test de navigation
  describe('Navigation', () => {
    it('devrais naviguer après retour()', () => {
      // Arrange
      component.redirecRoute = 'groupecours';

      // Act
      component.retour();

      // Assert
      expect(mockRouter.navigate).toHaveBeenCalledWith(['groupecours'], {
        queryParams: { redirectTo: 'mesgroupes' }
      });
    });
  });

  // Test gestion des indices
  describe('Gestion Indices', () => {
    it('devrais ajouter un indice a une question', () => {
      // Arrange
      const questionIndex = 0;
      component.liste_ajout_question = [{
        $type: TypeQuestion.Vide,
        id: 1,
        enonce: '',
        exerciceId: 1,
        demanderDemarche: false,
        indices: [],
        reponsesUtilisateur: []
      }];
      component.newIndiceText = 'Test Indice';
      component.newIndiceEssaies = 2;

      // Act
      component.addIndice(questionIndex);

      // Assert
      expect(component.liste_ajout_question[0].indices.length).toBe(1);
      expect(component.liste_ajout_question[0].indices[0].indiceText).toBe('Test Indice');
      expect(component.liste_ajout_question[0].indices[0].essaies).toBe(2);
    });

    it('devrais supprimer un indice de la question', () => {
      // Arrange
      const questionIndex = 0;
      const testIndice: Indice = {
        id: 1,
        indiceText: 'Test Indice',
        essaies: 2,
        questionId: 1
      };
      component.liste_ajout_question = [{
        $type: TypeQuestion.Vide,
        id: 1,
        enonce: '',
        exerciceId: 1,
        demanderDemarche: false,
        indices: [testIndice],
        reponsesUtilisateur: []
      }];

      // Act
      component.removeIndice(questionIndex, testIndice);

      // Assert
      expect(component.liste_ajout_question[0].indices.length).toBe(0);
    });
  });

  // Test la 'sanitization'
  describe('Sanitization du contenu', () => {
    it('devrais sanitize en retirant les tags HTML', () => {
      // Arrange
      const content = '<p>Test content</p>';

      // Act
      const result = component.sanitizeContent(content);

      // Assert
      expect(result).toBe('Test content');
    });

    it('devrais ajouter des p tag au contenu', () => {
      // Arrange
      const content = 'Test content';

      // Act
      const result = component.ajouterPTags(content);

      // Assert
      expect(result).toBe('<p>Test content</p>');
    });
  });

  describe("Gestion de plage exclusion", () => {

    // setup
    beforeEach(() => {
      component.variables = [{
        nom: 'testVar',
        min: 0,
        max: 100,
        increment: 1,
        unite: 'm',
        excludeRanges: [] // liste des exclude range
      }];

      // les exlude range 
      component.excludeRangeMap = {
        'testVar': {
          start: 0,
          end: 0
        }
      };

      // set les erreurs
      component.errorsExcludeRangeMap = {
        'testVar': {
          start: '',
          end: ''
        }
      };
    });

    it('devrais ajouter une plage d\'exclusion valide', () => {
      const variable = component.variables[0];
      component.excludeRangeMap['testVar'] = {
        start: 20,
        end: 30
      };

      const event = new Event('submit');
      component.ajouterExcludeRange(variable, event);

      expect(variable.excludeRanges?.length).toBe(1);
      expect(variable.excludeRanges?.[0]).toEqual({
        start: 20,
        end: 30
      });
    });

    it('devrais rejeter une plage où début >= fin', () => {
      const variable = component.variables[0];
      component.excludeRangeMap['testVar'] = {
        start: 30,
        end: 20
      };

      const event = new Event('submit');
      component.ajouterExcludeRange(variable, event);

      expect(variable.excludeRanges?.length).toBe(0);
      expect(component.errorsExcludeRangeMap['testVar'].start)
        .toBe('La valeur de début doit être inférieure à la valeur de fin');
    });

    it('devrais rejeter une plage hors des limites de la variable', () => {
      const variable = component.variables[0];
      component.excludeRangeMap['testVar'] = {
        start: -10,
        end: 150
      };

      const event = new Event('submit');
      component.ajouterExcludeRange(variable, event);

      expect(variable.excludeRanges?.length).toBe(0);
      expect(component.errorsExcludeRangeMap['testVar'].start)
        .toBe('La valeur de début doit être entre 0 et 100');
      expect(component.errorsExcludeRangeMap['testVar'].end)
        .toBe('La valeur de fin doit être entre 0 et 100');
    });

    it('devrais rejeter une plage qui chevauche une plage existante', () => {
      const variable = component.variables[0];
      variable.excludeRanges = [{
        start: 20,
        end: 30
      }];

      component.excludeRangeMap['testVar'] = {
        start: 25,
        end: 35
      };

      const event = new Event('submit');
      component.ajouterExcludeRange(variable, event);

      expect(variable.excludeRanges.length).toBe(1);
      expect(component.errorsExcludeRangeMap['testVar'].start)
        .toBe('Cette plage chevauche une plage d\'exclusion existante');
    });

    it('devrais permettre de supprimer une plage d\'exclusion', () => {
      const variable = component.variables[0];
      variable.excludeRanges = [{
        start: 20,
        end: 30
      }];

      component.supprimerExcludeRange(variable, 0); // supprime la premiere plage

      expect(variable.excludeRanges.length).toBe(0);
    });

  })

  it('RTB devrait retourner bonne formule', () => {
    const latexString = 'V =\\frac{d_{ 1 } +d_{ 2 } } { \\Delta t_{ 1 } +\\Delta t_{ 2 } }'
    component.setFormuleKatex([latexString, 'enonce']);

    expect(component.editorContent)
      .toBe('undefined<span> {$${ V =\\frac{d_{ 1 } +d_{ 2 } } { \\Delta t_{ 1 } +\\Delta t_{ 2 } } }$$} </span>');

    const rtbElement = fixture.debugElement.query(By.css('#enonce'));
    expect(rtbElement).toBeTruthy(); //Vérifie que l'élément existe
    expect(component.rtb_enonce._editorContent).toBe(undefined);
  });
});
