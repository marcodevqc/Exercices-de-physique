import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { QuestionCardComponent } from './question-card.component';
import { QuestionService } from '../../../services/question/question.service';
import { of } from 'rxjs';
import { Question, TypeQuestion } from '../../../models/question/question';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';
import { DeleteModalComponent } from '../../assets/delete-modal/delete-modal.component';
import { DetailsModalComponent } from '../../assets/details-modal/details-modal.component';

describe('QuestionCardComponent', () => {
  let component: QuestionCardComponent;
  let fixture: ComponentFixture<QuestionCardComponent>;
  let questionsService: QuestionService;
  let mockQuestions: Question[];

  beforeEach(async () => {
    mockQuestions = [
      {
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
      }
    ];

    await TestBed.configureTestingModule({
      declarations: [QuestionCardComponent, SucessModalComponent, DeleteModalComponent, DetailsModalComponent],
      imports: [HttpClientTestingModule],
      providers: [QuestionService]
    })
      .compileComponents();

    fixture = TestBed.createComponent(QuestionCardComponent);
    component = fixture.componentInstance;
    questionsService = TestBed.inject(QuestionService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch and display questions on initialization', () => {
    spyOn(questionsService, 'getQuestions').and.returnValue(of(mockQuestions));

    fixture.detectChanges(); // trigger ngOnInit

    expect(component.questions.length).toBe(2);
    expect(component.questions).toEqual(mockQuestions);
  });
});

