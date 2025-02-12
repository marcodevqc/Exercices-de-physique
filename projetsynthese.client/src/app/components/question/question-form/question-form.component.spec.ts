import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionFormComponent } from './question-form.component';
import { QuestionService } from '../../../services/question/question.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TypeQuestion } from '../../../models/question/question';

describe('QuestionFormComponent', () => {
  let component: QuestionFormComponent;
  let fixture: ComponentFixture<QuestionFormComponent>;
  let mockQuestionService: jasmine.SpyObj<QuestionService>;

  beforeEach(async () => {
    // Créer un mock QuestionService
    mockQuestionService = jasmine.createSpyObj('QuestionService', ['getQuestion']);

    await TestBed.configureTestingModule({
      declarations: [QuestionFormComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: QuestionService, useValue: mockQuestionService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestionFormComponent);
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
