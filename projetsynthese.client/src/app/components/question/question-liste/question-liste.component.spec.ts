/* eslint-disable @typescript-eslint/no-unused-vars */

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Question, TypeQuestion } from '../../../models/question/question';
import { QuestionService } from '../../../services/question/question.service';
import { QuestionListeComponent } from './question-liste.component';

describe('QuestionListeComponent', () => {
  let component: QuestionListeComponent;
  let fixture: ComponentFixture<QuestionListeComponent>;
  let questionService: QuestionService;

  const questions: Question[] =
    [{
        id: 1, enonce: "Question 1", $type: TypeQuestion.Choix, demanderDemarche: false,
        exerciceId: 0,
        indices: [],
        reponsesUtilisateur: []
    },
      {
          id: 2, enonce: "Question 2", $type: TypeQuestion.Choix, demanderDemarche: false,
          exerciceId: 0,
          indices: [],
          reponsesUtilisateur: []
      }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [QuestionListeComponent],
      providers: [
        { provide: QuestionService, useValue: { getQuestions: () => of(questions) } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestionListeComponent);
    component = fixture.componentInstance;
    questionService = TestBed.inject(QuestionService);
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /*it("should fetch and display questions", () => { 
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.questions.length).toBe(2);
    expect(component.questions).toEqual(questions);
  })*/
});
