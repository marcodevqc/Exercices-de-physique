import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionNumeriqueEtudiantComponent } from './question-numerique-etudiant.component';

describe('QuestionNumeriqueEtudiantComponent', () => {
  let component: QuestionNumeriqueEtudiantComponent;
  let fixture: ComponentFixture<QuestionNumeriqueEtudiantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuestionNumeriqueEtudiantComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuestionNumeriqueEtudiantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
