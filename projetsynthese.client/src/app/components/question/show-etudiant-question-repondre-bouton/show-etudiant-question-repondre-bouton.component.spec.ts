import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShowEtudiantQuestionRepondreBoutonComponent } from './show-etudiant-question-repondre-bouton.component';

describe('ShowEtudiantQuestionRepondreBoutonComponent', () => {
  let component: ShowEtudiantQuestionRepondreBoutonComponent;
  let fixture: ComponentFixture<ShowEtudiantQuestionRepondreBoutonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShowEtudiantQuestionRepondreBoutonComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowEtudiantQuestionRepondreBoutonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Test getIconClasses method
  describe('getIconClasses', () => {
    it('should return correct icon class with custom icon', () => {
      component.icon = 'star-fill';
      expect(component.getIconClasses()).toBe('bi-star-fill');
    });

    it('should return default check-circle icon class', () => {
      expect(component.getIconClasses()).toBe('bi-check-circle');
    });
  });

  // Test onRepondre method and repondre event emitter
  describe('onRepondre', () => {
    it('should emit event when button is enabled and not loading', () => {
      spyOn(component.repondre, 'emit');
      component.isDisabled = false;
      component.isLoading = false;

      component.onRepondre();

      expect(component.repondre.emit).toHaveBeenCalled();
    });

    it('should not emit event when button is disabled', () => {
      spyOn(component.repondre, 'emit');
      component.isDisabled = true;
      component.isLoading = false;

      component.onRepondre();

      expect(component.repondre.emit).not.toHaveBeenCalled();
    });

    it('should not emit event when button is loading', () => {
      spyOn(component.repondre, 'emit');
      component.isDisabled = false;
      component.isLoading = true;

      component.onRepondre();

      expect(component.repondre.emit).not.toHaveBeenCalled();
    });
  });
});
