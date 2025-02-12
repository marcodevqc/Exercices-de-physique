import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AddQuestionDeroulantComponent } from './add-question-deroulant.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { QuestionService } from '../../../services/question/question.service';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component';
import { QuillModule } from 'ngx-quill';
import { TypeReponse } from '../../../models/reponse/reponse';
import { ModalComponent } from '../../assets/modal/modal.component';

describe('AddQuestionDeroulantComponent', () => {
  let component: AddQuestionDeroulantComponent;
  let fixture: ComponentFixture<AddQuestionDeroulantComponent>;
  let router: jasmine.SpyObj<Router>;

  const mockQuestion = {
    reponses: [
      { id: 1, valeur: 'Choix 1', positionTexte: 0, isAnswer: false, $type: TypeReponse.Deroulante },
      { id: 2, valeur: 'Choix 2', positionTexte: 0, isAnswer: true, $type: TypeReponse.Deroulante },
      { id: 3, valeur: 'Choix 3', positionTexte: 1, isAnswer: false, $type: TypeReponse.Deroulante }
    ],
    reponseTexte: 'Texte {0} suite {1}',
    isValid: true
  };

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: '/enseignant/exercice/modifier/1'
    });

    await TestBed.configureTestingModule({
      declarations: [
        AddQuestionDeroulantComponent,
        SucessModalComponent,
        RichTextBoxComponent,
        ModalComponent
      ],
      imports: [
        FormsModule,
        ReactiveFormsModule,
        QuillModule.forRoot(),
        HttpClientTestingModule
      ],
      providers: [
        QuestionService,
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddQuestionDeroulantComponent);
    component = fixture.componentInstance;
    component.question = { ...mockQuestion, reponses: [...mockQuestion.reponses] };
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  describe('Validation du contenu', () => {
    it('devrait afficher une erreur quand le contenu est vide', () => {
      component.onEditorContentChange('');
      expect(component.editorContentError).toBe('Le contenu ne peut pas être vide');
      expect(component.question.isValid).toBeFalse();
    });

    it('devrait afficher une erreur quand aucun menu déroulant n\'est ajouté', () => {
      component.liste_option_position = [];
      component.onEditorContentChange('Texte sans menu déroulant');
      expect(component.editorContentError).toBe('Veuillez ajouter au moins un menu déroulant avec des choix de réponses.');
      expect(component.question.isValid).toBeFalse();
    });

    it('devrait valider le contenu avec des menus déroulants', () => {
      component.onEditorContentChange('Texte {0} avec menu');
      expect(component.editorContentError).toBeNull();
      expect(component.question.isValid).toBeTrue();
    });
  });

  describe('Gestion des choix de réponses', () => {
    it('devrait empêcher l\'ajout d\'un choix vide', () => {
      component.addChoixReponse(0, '');
      expect(component.input_error).toBe('Les choix de réponses ne peuvent pas être vide');
    });

    it('devrait empêcher l\'ajout d\'un choix avec uniquement des espaces', () => {
      component.addChoixReponse(0, '   ');
      expect(component.input_error).toBe('Les choix de réponses ne peuvent pas être vide');
    });
  });

  describe('Validation de la sauvegarde', () => {
    beforeEach(() => {
      component.addOptionDeroulante();
      component.setInfoModal(0);
    });

    it('ne devrait pas permettre la sauvegarde sans choix de réponse', fakeAsync(() => {
      component.optionChoisi!.choix_combobox = [];
      expect(component.canSaveChoices()).toBeFalse();
      tick();
      expect(component.globalError).toBe('Veuillez ajouter au moins un choix de réponse');
    }));

    it('ne devrait pas permettre la sauvegarde sans bonne réponse sélectionnée', fakeAsync(() => {
      component.optionChoisi!.choix_combobox = [
        { id: 1, valeur: 'Choix', positionTexte: 0, isAnswer: false, $type: TypeReponse.Deroulante }
      ];
      expect(component.canSaveChoices()).toBeFalse();
      tick();
      expect(component.globalError).toBe('Veuillez sélectionner au moins une bonne réponse');
    }));

    it('devrait permettre la sauvegarde avec des choix valides', fakeAsync(() => {
      component.optionChoisi!.choix_combobox = [
        { id: 1, valeur: 'Choix 1', positionTexte: 0, isAnswer: true, $type: TypeReponse.Deroulante }
      ];
      expect(component.canSaveChoices()).toBeTrue();
      tick();
      expect(component.globalError).toBeNull();
    }));
  });

  describe('Gestion du modal', () => {
    it('devrait permettre l\'annulation avec un modal vide', () => {
      component.optionChoisi = { positionTexte: 0, choix_combobox: [] };
      expect(component.canCancel()).toBeTrue();
    });

    it('ne devrait pas permettre l\'annulation avec des choix invalides', () => {
      component.optionChoisi = {
        positionTexte: 0,
        choix_combobox: [{ id: 1, valeur: 'Choix', positionTexte: 0, isAnswer: false, $type: TypeReponse.Deroulante }]
      };
      expect(component.canCancel()).toBeFalse();
    });
  });

  describe('Nettoyage du contenu', () => {
    it('devrait nettoyer les balises HTML du contenu', () => {
      const contenuBrut = '<p>Texte avec {0} balises</p>';
      const contenuNettoye = component.sanitizeContent(contenuBrut);
      expect(contenuNettoye).toBe('Texte avec {0} balises');
    });

    it('devrait retourner une chaîne vide pour un contenu null', () => {
      expect(component.sanitizeContent('')).toBe('');
    });
  });

  describe('Suppression d\'options', () => {
    it('devrait mettre à jour correctement le texte après suppression', () => {
      component.editorContent = 'Début {0} milieu {1} fin';
      component.supprimerOptionDeroulante(0);
      expect(component.editorContent).toBe('Début milieu {1} fin');
    });
  });
});
