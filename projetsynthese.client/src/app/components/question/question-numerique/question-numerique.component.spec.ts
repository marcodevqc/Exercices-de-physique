import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuestionNumeriqueComponent } from './question-numerique.component';
import { ModalComponent } from '../../assets/modal/modal.component';
import { TypeQuestion } from '../../../models/question/question';
import { TypeReponse } from '../../../models/reponse/reponse';
import { LatexValidationService } from '../../../services/latexvalidation/LatexValidationService.service';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component';
import { ConstantesUnitesService } from '../../../services/constantesUnites/constantes-unites.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';


describe('QuestionNumeriqueComponent', () => {
  let component: QuestionNumeriqueComponent;
  let fixture: ComponentFixture<QuestionNumeriqueComponent>;
  let router: jasmine.SpyObj<Router>;
  let latexValidationService: jasmine.SpyObj<LatexValidationService>;

  const mockQuestion = {
    id: 1,
    enonce: "Calculez le module de la force",
    $type: TypeQuestion.Numerique,
    demanderDemarche: false,
    pointage: 0,
    exerciceId: 0,
    reponses: []
  };

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: 'test/url'
    });
    const latexValidationSpy = jasmine.createSpyObj('LatexValidationService',
      ['validateAndRenderLatex', 'renderFormula']);

    await TestBed.configureTestingModule({
      declarations: [
        QuestionNumeriqueComponent,
        RichTextBoxComponent,
        ModalComponent
      ],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: LatexValidationService, useValue: latexValidationSpy },
        ConstantesUnitesService
      ]
    }).compileComponents();

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    latexValidationService = TestBed.inject(LatexValidationService) as jasmine.SpyObj<LatexValidationService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestionNumeriqueComponent);
    component = fixture.componentInstance;
    component.question = { ...mockQuestion };
    fixture.detectChanges();
  });

  it('devrait créer', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialisation', () => {
    it('devrait créer une nouvelle réponse si aucune n\'existe', () => {
      component.setNouvelleReponse();
      expect(component.reponse).toBeTruthy();
      expect(component.reponse?.$type).toBe(TypeReponse.Numerique);
    });
  });

  describe('Gestion des formules', () => {
    it('devrait ajouter une nouvelle formule', () => {
      const longueurInitiale = component.formulasArray.length;
      component.ajouterFormule();
      expect(component.formulasArray.length).toBe(longueurInitiale + 1);
    });

    it('devrait supprimer une formule existante', () => {
      component.ajouterFormule();
      const longueurInitiale = component.formulasArray.length;
      component.retirerFormule(0);
      expect(component.formulasArray.length).toBe(longueurInitiale - 1);
    });

    it('devrait valider une formule LaTeX valide', () => {
      latexValidationService.validateAndRenderLatex.and.returnValue({
        isValid: true,
        renderedFormula: '2x + 1',
        error: ''
      });

      component.ajouterFormule();
      const control = component.getFormuleControl(0);
      control.setValue('2x + 1');

      expect(component.formuleErreur[0]).toBeUndefined();
      expect(latexValidationService.validateAndRenderLatex).toHaveBeenCalled();
    });
  });

  describe('Gestion de la démarche', () => {
    it('devrait activer/désactiver la démarche de résolution', () => {
      const eventMock = { target: { checked: true } } as unknown as Event;
      component.onDemarcheResolutionChange(eventMock);
      expect(component.activeDemarcheResolution).toBeTrue();
    });
  });

  describe('Validation du formulaire', () => {
    it('devrait être invalide avec des valeurs négatives', () => {
      component.form.get('chiffreApresVirgule')?.setValue(-1);
      component.form.get('margeErreur')?.setValue(-0.5);

      expect(component.form.valid).toBeFalse();
    });

    it('devrait être valide avec des valeurs positives', () => {
      component.form.get('chiffreApresVirgule')?.setValue(2);
      component.form.get('margeErreur')?.setValue(0.5);

      expect(component.form.valid).toBeTrue();
    });
  });

  describe('Rendu du template', () => {
    it('devrait afficher les champs de saisie pour chaque formule', () => {
      component.ajouterFormule();
      fixture.detectChanges();

      const inputs = fixture.nativeElement.querySelectorAll('.form-control');
      expect(inputs.length).toBeGreaterThan(0);
    });
  });
});
