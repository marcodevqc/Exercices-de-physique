import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AddQuestionChoixSimpleComponent } from './add-question-choix-simple.component';
import { TypeReponse } from '../../../models/reponse/reponse';
import { ModalComponent } from '../../assets/modal/modal.component';

describe('AddQuestionChoixSimpleComponent', () => {
  let component: AddQuestionChoixSimpleComponent;
  let fixture: ComponentFixture<AddQuestionChoixSimpleComponent>;
  let router: jasmine.SpyObj<Router>;

  const mockQuestion = {
    reponses: [
      { id: 1, valeur: 'Choix 1', isAnswer: false, position: 0, $type: TypeReponse.Choix },
      { id: 2, valeur: 'Choix 2', isAnswer: false, position: 1, $type: TypeReponse.Choix }
    ],
    isValid: false
  };

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: '/enseignant/exercice/modifier/1'
    });

    await TestBed.configureTestingModule({
      declarations: [AddQuestionChoixSimpleComponent, ModalComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddQuestionChoixSimpleComponent);
    component = fixture.componentInstance;
    component.question = { ...mockQuestion, reponses: [...mockQuestion.reponses] };
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  describe('Validation des réponses', () => {
    it('devrait marquer une réponse comme invalide si elle est vide', () => {
      component.validateChoice(0, '');
      expect(component.errors[0]).toContain('La réponse ne doit pas être vide.');
    });

    it('devrait valider une réponse non-vide', () => {
      component.validateChoice(0, 'Une réponse valide');
      expect(component.errors[0]?.length).toBe(0);
    });

    it('devrait mettre à jour la validité globale de la question', () => {
      component.question.reponses[0].valeur = 'Réponse 1';
      component.question.reponses[0].isAnswer = true;
      component.updateQuestionValidity();
      expect(component.question.isValid).toBeTrue();
    });

    it('devrait afficher une erreur si aucune réponse n\'est sélectionnée', () => {
      component.question.reponses.forEach((r: { isAnswer: boolean; }) => r.isAnswer = false);
      component.updateQuestionValidity();
      expect(component.globalError).toBe('Veuillez sélectionner au moins une bonne réponse');
    });
  });

  describe('Gestion des réponses', () => {
    it('devrait ajouter une nouvelle réponse avec un ID incrémenté', () => {
      const longueurInitiale = component.question.reponses.length;
      component.addChoice();
      expect(component.question.reponses.length).toBe(longueurInitiale + 1);
      const nouvelleReponse = component.question.reponses[longueurInitiale];
      expect(nouvelleReponse.id).toBe(3);
    });

    it('devrait supprimer une réponse et mettre à jour les erreurs', () => {
      component.errors[0] = ['Une erreur'];
      component.removeChoice(0);
      expect(component.errors[0]).toBeUndefined();
      expect(component.question.reponses.length).toBe(1);
    });

    it('devrait gérer la position des réponses lors de l\'ajout', () => {
      component.addChoice();
      const nouvelleReponse = component.question.reponses[component.question.reponses.length - 1];
      expect(nouvelleReponse.position).toBe(2);
    });
  });

  describe('Gestion des cases à cocher', () => {
    it('devrait mettre à jour isAnswer et la validité lors du changement', () => {
      component.handleCheckboxChange(0, true);
      expect(component.question.reponses[0].isAnswer).toBeTrue();
      expect(component.question.isValid).toBeDefined();
    });
  });

  describe('Gestion des fichiers', () => {
    it('devrait gérer la sélection d\'un fichier image', (done) => {
      const file = new File([''], 'test.png', { type: 'image/png' });
      const event = { target: { files: [file] } };

      component.onFileSelected(event, 0);

      const reader = new FileReader();
      reader.onload = (e: any) => {
        expect(component.question.reponses[0].imageUrl).toBeDefined();
        expect(component.question.reponses[0].valeur).toContain('<img src=');
        done();
      };
      reader.readAsDataURL(file);
    });

    it('ne devrait pas modifier la réponse si aucun fichier n\'est sélectionné', () => {
      const event = { target: { files: [] } };
      const valeurInitiale = component.question.reponses[0].valeur;

      component.onFileSelected(event, 0);
      expect(component.question.reponses[0].valeur).toBe(valeurInitiale);
    });
  });

  describe('Interaction avec le clavier LaTeX', () => {
    it('devrait configurer correctement la cible RTB', () => {
      const mockElement = document.createElement('div');
      mockElement.id = 'whereIsRTB';
      document.body.appendChild(mockElement);

      component.setWhereIsRTB_simple('test-id');
      expect(mockElement.innerHTML).toBe('test-id');

      document.body.removeChild(mockElement);
    });
  });

  describe('Interaction avec le template', () => {
    it('devrait afficher les boutons d\'action pour chaque réponse', () => {
      const boutonsAction = fixture.nativeElement.querySelectorAll('.btn-group');
      expect(boutonsAction.length).toBe(component.question.reponses.length);
    });
  });
});
