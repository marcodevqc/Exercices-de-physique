import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { ShowEtudiantQuestionBaseComponent } from './show-etudiant-question-base.component';

// Crée une sous-classe pour les tests
@Component({
  selector: 'app-show-etudiant-question-test',
  template: ''
})
class ShowEtudiantQuestionTestComponent extends ShowEtudiantQuestionBaseComponent {
    override repondre(): void {
        throw new Error('Méthode pas implémenté.');
    }

}

describe('ShowEtudiantQuestionBaseComponent', () => {
  let component: ShowEtudiantQuestionTestComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionTestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShowEtudiantQuestionTestComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ShowEtudiantQuestionTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
