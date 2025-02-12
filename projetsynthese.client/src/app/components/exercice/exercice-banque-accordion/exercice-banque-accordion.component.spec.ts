import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExerciceBanqueAccordionComponent } from './exercice-banque-accordion.component';
import { BadgeNumeroterComponent } from '../../assets/badge-numeroter/badge-numeroter.component';
import { QuestionCarteAjoutQuestionComponent } from '../../question/question-carte-ajout-question/question-carte-ajout-question.component';
import { ApercuModalComponent } from '../../assets/apercu-modal/apercu-modal.component';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { Exercice } from '../../../models/exercice';
import { HttpClientModule } from '@angular/common/http';

describe('ExerciceBanqueAccordionComponent', () => {
  let component: ExerciceBanqueAccordionComponent;
  let fixture: ComponentFixture<ExerciceBanqueAccordionComponent>;
  const mockExercice: Exercice = {
    id: 2,
    titre: "Exercice de Géographie",
    enonce: "Exercice de Géographie",
    demarcheDisponible: true,
    questions: [],
    auteurUtilisateurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
    activiteId: 0,
    isPublique: false,
    auteur: {
      id: 1, nom: 'Chare', prenom: 'Tony',
      noEnseignant: '1'
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule, HttpClientModule],
      declarations: [ExerciceBanqueAccordionComponent, BadgeNumeroterComponent, QuestionCarteAjoutQuestionComponent, ApercuModalComponent],
      providers: [{
        provide: ActivatedRoute,
        useValue: {
          paramMap: of({ get: () => '1' })
        }
      }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExerciceBanqueAccordionComponent);
    component = fixture.componentInstance;
    component.exercice = mockExercice;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should see the title of the exercice in the h2', () => {
    const titleElement = fixture.nativeElement.querySelector('h2')
    expect(titleElement.textContent).toBe(mockExercice.titre);
  })

  it('should see the enonce of the exercice in the p tag', () => {
    const pElement = fixture.nativeElement.querySelector('#enonce-exercice-accordion')
    expect(pElement.textContent).toBe(mockExercice.enonce);
  })

  it('should see the auteur of the exercice in the span tag', () => {
    const spanElement = fixture.nativeElement.querySelector('#auteur-exercice-accordion')
    const stringAuteur = `Auteur(e): ${mockExercice.auteur?.prenom} ${mockExercice.auteur?.nom}`
    expect(spanElement.textContent).toBe(stringAuteur);
  })
});
