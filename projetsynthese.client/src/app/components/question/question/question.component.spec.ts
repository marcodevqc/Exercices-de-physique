import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionComponent } from './question.component';
import { QuestionService } from '../../../services/question/question.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TypeQuestion } from '../../../models/question/question';

describe('QuestionComponent', () => {
  let component: QuestionComponent;
  let fixture: ComponentFixture<QuestionComponent>;
  let mockQuestionService: jasmine.SpyObj<QuestionService>;

  beforeEach(async () => {
    // Créer un mock QuestionService
    mockQuestionService = jasmine.createSpyObj('QuestionService', ['getQuestion']);

    await TestBed.configureTestingModule({
      declarations: [QuestionComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: QuestionService, useValue: mockQuestionService }
      ]
    })
      .compileComponents();

    (window as any).MathJax = {
      typeset: () => { }
    };
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestionComponent);
    component = fixture.componentInstance;
    mockQuestionService.getQuestion.and.returnValue(of({
      id: 1,
      enonce: 'test enonce',
      $type: TypeQuestion.Choix,
      demanderDemarche: false,
      exerciceId: 2,
      indices: [],
      reponsesUtilisateur: []
    }));
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


