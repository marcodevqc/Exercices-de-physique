import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms'; // Import ReactiveFormsModule
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AddQuestionComponent } from './add-question.component';
import { QuestionService } from '../../../services/question/question.service';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component'

describe('AddQuestionComponent', () => {
  let component: AddQuestionComponent;
  let fixture: ComponentFixture<AddQuestionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddQuestionComponent, SucessModalComponent],
      imports: [
        ReactiveFormsModule, // Use ReactiveFormsModule here
        HttpClientTestingModule
      ],
      providers: [QuestionService]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddQuestionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


