import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowEnseignantQuestionNumeriqueComponent } from './show-enseignant-question-numerique.component';

describe('ShowEnseignantQuestionNumeriqueComponent', () => {
  let component: ShowEnseignantQuestionNumeriqueComponent;
  let fixture: ComponentFixture<ShowEnseignantQuestionNumeriqueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShowEnseignantQuestionNumeriqueComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowEnseignantQuestionNumeriqueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
