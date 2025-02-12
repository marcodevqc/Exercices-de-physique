import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ExerciceComponent } from './exercice.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('ExerciceComponent', () => {
  let component: ExerciceComponent;
  let fixture: ComponentFixture<ExerciceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      declarations: [ExerciceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExerciceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render enoncé avec les variables', async () => {
    // Configure l'énoncé de l'exercice et une instance d'exercice.
    component.exerciceSelectionner = { enonce: 'La vitesse est {v} m/s' } as any;
    component.exerciceInstanceSelectionner = { id: 1 } as any;

    // Spy poursurveiller si la méthode est appelée et avec quels arguments.
    const renderSpy = spyOn(component['katexVariableRenderService'], 'render').and.returnValue('Rendu Enonce');

    await component.renderEnonce();

    // Vérifie si `katexVariableRenderService.render` a été appelée avec renderEnonce()
    expect(renderSpy).toHaveBeenCalled();

    // Vérifie que le résultat du rendu est bien assigné à `component.renderedEnonce`.
    expect(component.renderedEnonce).toBe('Rendu Enonce');
  });


  it('should call katexVariableRenderService.loadConstantes on init', async () => {
    // Spy méthode loadConstantes
    const loadConstantesSpy = spyOn(component['katexVariableRenderService'], 'loadConstantes').and.returnValue(Promise.resolve());

    // Spy renderEnonce
    const renderEnonceSpy = spyOn(component, 'renderEnonce');

    await component.ngOnInit();

    // Vérifie si katexVariableRenderService.loadConstantes a été appelée.
    expect(loadConstantesSpy).toHaveBeenCalled();

    // Vérifie si renderEnonce a été appelée après le chargement des constantes.
    expect(renderEnonceSpy).toHaveBeenCalled();
  });


  it('should appeler extractVariablesFromExerciceInstanceWithNames avec les bons arguments', async () => {
    // Spy méthode extractVariablesFromExerciceInstanceWithNames
    const extractSpy = spyOn(
      component['katexVariableRenderService'], 'extractVariablesFromExerciceInstanceWithNames'
    ).and.returnValue({ v: '10' });

    // Configure l'exercice et l'instance d'exercice.
    component.exerciceSelectionner = { enonce: 'La vitesse est {v} m/s' } as any;
    component.exerciceInstanceSelectionner = { id: 1 } as any;

    // Appelle la méthode renderEnonce, qui utilise extractVariablesFromExerciceInstanceWithNames.
    await component.renderEnonce();

    // Vérifie si extractVariablesFromExerciceInstanceWithNames est appelé avec les bons arguments.
    if (component.exerciceInstanceSelectionner && component.exerciceSelectionner) {
      expect(extractSpy).toHaveBeenCalledWith(
        component.exerciceInstanceSelectionner,
        component.exerciceSelectionner
      );
    }
  });
});
