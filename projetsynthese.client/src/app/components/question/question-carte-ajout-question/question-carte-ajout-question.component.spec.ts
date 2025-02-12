import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionCarteAjoutQuestionComponent } from './question-carte-ajout-question.component';
import { HttpClientModule } from '@angular/common/http';

describe('QuestionCarteAjoutQuestionComponent', () => {
  let component: QuestionCarteAjoutQuestionComponent;
  let fixture: ComponentFixture<QuestionCarteAjoutQuestionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuestionCarteAjoutQuestionComponent],
      imports: [HttpClientModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuestionCarteAjoutQuestionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
