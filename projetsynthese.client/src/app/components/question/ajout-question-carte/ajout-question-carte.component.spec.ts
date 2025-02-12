import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { QuillModule } from 'ngx-quill';
import { of } from 'rxjs';
import { AjoutQuestionCarteComponent } from './ajout-question-carte.component';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component';
import { ModalComponent } from '../../assets/modal/modal.component';
import { KeyboardLatexComponent } from '../../assets/keyboard-latex/keyboard-latex.component';
import { TypeQuestion } from '../../../models/question/question';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../../services/toast/toast.service';

describe('AjoutQuestionCarteComponent', () => {
  let component: AjoutQuestionCarteComponent;
  let fixture: ComponentFixture<AjoutQuestionCarteComponent>;
  let router: jasmine.SpyObj<Router>;
  let sanitizer: jasmine.SpyObj<DomSanitizer>;
  let toastService: jasmine.SpyObj<ToastService>;

  const mockQuestion = {
    id: 1,
    enonce: "Calculez l'angle du vecteur",
    $type: TypeQuestion.Numerique,
    indices: [],
    reponses: [],
    isValid: true
  };

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: 'test/url'
    });
    const sanitizerSpy = jasmine.createSpyObj('DomSanitizer', ['bypassSecurityTrustHtml']);
    const toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    const activatedRouteMock = {
      queryParamMap: of(new Map())
    };

    await TestBed.configureTestingModule({
      declarations: [
        AjoutQuestionCarteComponent,
        RichTextBoxComponent,
        KeyboardLatexComponent,
        ModalComponent
      ],
      imports: [
        QuillModule.forRoot(),
        FormsModule,
        NgbAccordionModule
      ],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: DomSanitizer, useValue: sanitizerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: ToastService, useValue: toastServiceSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    sanitizer = TestBed.inject(DomSanitizer) as jasmine.SpyObj<DomSanitizer>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AjoutQuestionCarteComponent);
    component = fixture.componentInstance;
    component.question = { ...mockQuestion };
    fixture.detectChanges();
  });

  it('devrait créer', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialisation', () => {
    it('devrait initialiser avec un énoncé par défaut si non défini', () => {
      component.question.enonce = undefined;
      component.ngOnInit();
      expect(component.question.enonce).toBe('Nouvelle question');
    });

    it('devrait initialiser le tableau des indices si non défini', () => {
      component.question.indices = undefined;
      component.ngOnInit();
      expect(component.question.indices).toEqual([]);
    });

    it('devrait initialiser en mode clone si le paramètre clone est présent', fakeAsync(() => {
      const mockActivatedRoute = TestBed.inject(ActivatedRoute);
      (mockActivatedRoute.queryParamMap as any) = of(new Map().set('clone', '1'));
      component.ngOnInit();
      tick();
      expect(component.modeClone).toBeTrue();
    }));
  });

  describe('Validation de question', () => {
    it('devrait marquer la question comme invalide si l\'énoncé est vide', () => {
      component.editorContent = '';
      component.selectedType = TypeQuestion.Numerique;
      component.validerQuestion();
      expect(component.question.isValid).toBeFalse();
      expect(component.questionEnonceError).toBeTruthy();
    });

    it('devrait marquer la question comme invalide si le type n\'est pas sélectionné', () => {
      component.editorContent = 'Test énoncé';
      component.selectedType = '';
      component.validerQuestion();
      expect(component.question.isValid).toBeFalse();
      expect(component.questionTypeError).toBeTruthy();
    });

    it('devrait marquer la question comme valide si l\'énoncé et le type sont remplis', () => {
      component.editorContent = 'Test énoncé';
      component.selectedType = TypeQuestion.Numerique;
      component.validerQuestion();
      expect(component.question.isValid).toBeTrue();
      expect(component.questionEnonceError).toBeNull();
      expect(component.questionTypeError).toBeNull();
    });
  });

  describe('Gestion des indices', () => {
    beforeEach(() => {
      component.question.indices = [];
    });

    it('devrait ajouter un indice avec du contenu et un nombre d\'essais valide', () => {
      component.indiceContent = 'Test indice';
      component.newIndiceEssais = 2;
      component.addIndice();
      expect(component.question.indices.length).toBe(1);
      expect(component.question.indices[0]).toEqual({
        indiceText: 'Test indice',
        essaies: 2
      });
    });

    it('ne devrait pas ajouter d\'indice si le contenu est vide', () => {
      component.indiceContent = '';
      component.newIndiceEssais = 2;
      component.addIndice();
      expect(component.question.indices.length).toBe(0);
      expect(component.errorMessage).toBeTruthy();
    });

    it('ne devrait pas ajouter d\'indice si le nombre d\'essais est invalide', () => {
      component.indiceContent = 'Test indice';
      component.newIndiceEssais = 0;
      component.addIndice();
      expect(component.question.indices.length).toBe(0);
      expect(component.errorMessage).toBeTruthy();
    });

    it('devrait supprimer un indice correctement', () => {
      const mockIndice = { id:1, questionId: 1, indiceText: 'Test', essaies: 1 };
      component.question.indices = [mockIndice];
      component.removeIndice(mockIndice);
      expect(component.question.indices.length).toBe(0);
      expect(toastService.show).toHaveBeenCalledWith('Indice supprimé avec succès', 'success');
    });
  });

  describe('Gestion du type de question', () => {
    it('devrait mettre à jour le type et réinitialiser les réponses pour type numérique', () => {
      component.selectedType = TypeQuestion.Numerique;
      component.onQuestionTypeChange();
      expect(component.question.$type).toBe(TypeQuestion.Numerique);
      expect(component.question.reponses).toEqual([]);
    });

    it('devrait initialiser reponseTexte pour type troué', () => {
      component.selectedType = TypeQuestion.Troue;
      component.onQuestionTypeChange();
      expect(component.question.reponseTexte).toBe('');
      expect(component.question.reponses).toEqual([]);
    });

    it('devrait supprimer reponseText lors du changement vers un autre type', () => {
      component.question.reponseText = 'test';
      component.selectedType = TypeQuestion.Numerique;
      component.onQuestionTypeChange();
      expect(component.question.reponseText).toBeUndefined();
    });
  });

  describe('Manipulation du contenu', () => {
    it('devrait sanitizer le contenu HTML avec des images', () => {
      const content = '<img src="test.jpg"><p>Test content</p>';
      const result = component.sanitizeContent(content);
      expect(result).toEqual('<img src="test.jpg" class="img-fluid" style="max-width: 200px;"><p>Test content</p>');
    });

    it('devrait traiter correctement les listes ordonnées', () => {
      const content = '<ol><li>Item 1</li></ol>';
      const result = component.sanitizeContent(content);
      expect(result).toContain('class="list-styled mt-2 mb-2"');
    });

    it('devrait retourner "" pour un contenu vide dans l\'énoncé', () => {
      component.question.enonce = '';
      const result = component.sanitizeContent('');
      expect(result).toBe('');
    });
  });

  describe('Conversion numéro en lettre', () => {
    it('devrait convertir correctement les numéros en lettres', () => {
      expect(component.numeroEnLettre(0)).toBe('a');
      expect(component.numeroEnLettre(1)).toBe('b');
      expect(component.numeroEnLettre(25)).toBe('z');
      expect(component.numeroEnLettre(26)).toBe('aa');
    });

    it('devrait lever une erreur pour les nombres négatifs', () => {
      expect(() => component.numeroEnLettre(-1)).toThrow();
    });
  });

  describe('setQuestionEnonce', () => {
    it('devrait mettre à jour l\'énoncé et le rendu', () => {
      const newContent = 'Nouveau contenu';
      sanitizer.bypassSecurityTrustHtml.and.returnValue('Contenu sécurisé' as any);

      component.setQuestionEnonce(newContent);

      expect(component.question.enonce).toBe(newContent);
      expect(sanitizer.bypassSecurityTrustHtml).toHaveBeenCalled();
      expect(component.renderedEnonce).toBe('Contenu sécurisé' as any);
    });

    it('devrait gérer un contenu vide', () => {
      component.setQuestionEnonce('');
      expect(component.question.enonce).toBe('');
      expect(component.renderedEnonce).toBe('Nouvelle question');
    });
  });
});
