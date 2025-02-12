import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { DashboardEnseignantComponent } from './dashboard-enseignant.component';
import { DiagrammeComponent } from '../diagramme/diagramme.component';

describe('DashboardEnseignantComponent', () => {
  let component: DashboardEnseignantComponent;
  let fixture: ComponentFixture<DashboardEnseignantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        DashboardEnseignantComponent,
        DiagrammeComponent // Déclarez le composant ici
      ],
      imports: [HttpClientModule, RouterTestingModule],
      providers: []
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardEnseignantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait retourner vrai si toutes les statistiques sont à 0 (valeurs par défaut)', () => {
    const result = component.valeursDefaut({ enCours: 0, nonCommence: 0, termine: 0 });
    expect(result).toBeTrue();
  });

  it('devrait retourner faux si au moins une statistique n\'est pas à 0', () => {
    const result = component.valeursDefaut({ enCours: 1, nonCommence: 0, termine: 0 });
    expect(result).toBeFalse();
  });
});
