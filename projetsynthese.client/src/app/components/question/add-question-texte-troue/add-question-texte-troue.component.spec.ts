import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AddQuestionTexteTroueComponent } from './add-question-texte-troue.component';
import { TypeReponse } from '../../../models/reponse/reponse';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component';
import { QuillModule } from 'ngx-quill';
import { ModalComponent } from '../../assets/modal/modal.component';

describe('AddQuestionTexteTroueComponent', () => {
  let component: AddQuestionTexteTroueComponent;
  let fixture: ComponentFixture<AddQuestionTexteTroueComponent>;

  const mockQuestion = {
    reponses: [
      { id: 1, valeur: 'Réponse 1', positionTexte: 0, $type: TypeReponse.Troue },
      { id: 2, valeur: 'Réponse 2', positionTexte: 1, $type: TypeReponse.Troue }
    ],
    reponseTexte: 'Texte {0} suite {1}',
    isValid: true
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AddQuestionTexteTroueComponent,
        RichTextBoxComponent,
        ModalComponent
      ],
      imports: [FormsModule, QuillModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddQuestionTexteTroueComponent);
    component = fixture.componentInstance;
    component.question = { ...mockQuestion, reponses: [...mockQuestion.reponses] };
    component.editorContent = mockQuestion.reponseTexte;
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialisation', () => {
    it('devrait initialiser avec le contenu de la question si fournie', () => {
      component.ngOnInit();
      expect(component.editorContent).toBe(mockQuestion.reponseTexte);
    });

    it('devrait marquer la question comme invalide si le contenu est vide', () => {
      component.question.reponseTexte = '';
      component.ngOnInit();
      expect(component.editorContentError).toBe('Le contenu ne peut pas être vide');
      expect(component.question.isValid).toBeFalse();
    });
  });

  describe('Validation des réponses', () => {

    it('devrait invalider une réponse vide', () => {
      mockQuestion.reponses[0].valeur = '';
      component.validerReponse(0, '');
      expect(component.errors[0]).toContain('La réponse ne doit pas être vide.');
      expect(component.question.isValid).toBeFalse();
    });

    it('devrait gérer la validation avec plusieurs réponses', () => {
      mockQuestion.reponses[0].valeur = 'Valider';
      mockQuestion.reponses[1].valeur = '';
      component.validerReponse(0, 'Valide');
      component.validerReponse(1, '');
      expect(component.question.isValid).toBeFalse();
    });
  });

  describe('Mise à jour de la validité de la question', () => {
    it('devrait marquer comme invalide si aucune réponse n\'existe', () => {
      component.question.reponses = [];
      component.updateQuestionValidity();
      expect(component.editorContentError).toBe('Veuillez ajouter au moins une réponse troué.');
      expect(component.question.isValid).toBeFalse();
    });

    it('devrait marquer comme invalide si le contenu est vide', () => {
      component.editorContent = '';
      component.updateQuestionValidity();
      expect(component.editorContentError).toBe('Le contenu ne peut pas être vide');
      expect(component.question.isValid).toBeFalse();
    });

    it('devrait marquer comme valide si toutes les conditions sont remplies', () => {
      component.editorContent = 'Contenu valide {0}';
      component.question.reponses = [{ id: 1, valeur: 'Réponse valide', positionTexte: 0, $type: TypeReponse.Troue }];
      component.updateQuestionValidity();
      expect(component.question.isValid).toBeTrue();
    });
  });

  describe('Gestion du contenu de l\'éditeur', () => {
    it('devrait mettre à jour le contenu et la validité lors du changement', () => {
      const newContent = 'Nouveau contenu {0}';
      component.onEditorContentChange(newContent);
      expect(component.editorContent).toBe(newContent);
      expect(component.question.reponseTexte).toBe(newContent);
    });

    it('devrait gérer les espaces multiples lors de la suppression', () => {
      component.editorContent = 'Texte   {0}   suite   {1}';
      component.supprimerReponseTroue(0);
      expect(component.editorContent).toBe('Texte suite {1}');
    });
  });

  describe('Interaction avec le modal de suppression', () => {
    it('devrait avoir un bouton de suppression pour chaque réponse', () => {
      fixture.detectChanges();
      const deleteButtons = fixture.debugElement.nativeElement.querySelectorAll('.btn-outline-danger');
      expect(deleteButtons.length).toBe(component.question.reponses.length);
    });

    it('devrait avoir un modal de confirmation pour chaque bouton de suppression', () => {
      fixture.detectChanges();
      const modals = fixture.debugElement.nativeElement.querySelectorAll('app-modal');
      expect(modals.length).toBe(component.question.reponses.length);
    });
  });
});
