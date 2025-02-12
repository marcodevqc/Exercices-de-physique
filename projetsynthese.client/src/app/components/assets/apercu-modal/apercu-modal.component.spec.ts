import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ApercuModalComponent } from './apercu-modal.component';
import { ExerciceComponent } from '../../exercice/exercice/exercice.component';
import { QuestionListeComponent } from '../../question/question-liste/question-liste.component';

describe('ApercuModalComponent', () => {
  let component: ApercuModalComponent;
  let fixture: ComponentFixture<ApercuModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ApercuModalComponent,
        ExerciceComponent,
        QuestionListeComponent
      ],
      imports: [HttpClientTestingModule]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ApercuModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Devrait initialisé les variables correctement', () => {
    component.exercice = { id: 1, enonce: 'Test', variables: [] } as any;
    component.ngOnInit();
    expect(component.exerciceSelectionner).toBeDefined();
    expect(component.exerciceSelectionner?.id).toBe(1);
  });

  it('Devrait nettoyer les abonnements', () => {
    const mockSubscription = jasmine.createSpyObj('Subscription', ['unsubscribe']);
    component['subscription'] = [mockSubscription];

    component.ngOnDestroy();

    expect(mockSubscription.unsubscribe).toHaveBeenCalled();
  });
});
