import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { DashboardEtudiantComponent } from './dashboard-etudiant.component';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { StatusService } from '../../../services/status/status.service';
import { Router } from '@angular/router';

// Mock des services
class MockGroupeCoursService {
  getGroupesDeEtudiant() {
    return of([
      { id: 1, nom: 'Groupe 1', activities: [] },
      { id: 2, nom: 'Groupe 2', activities: [] }
    ]);
  }
}

class MockStatusService {
  getActiviteStatus(idActivite: number) {
    return of({
      activiteId: idActivite,
      activiteStatus: 'EnCours',
      nbQuestionReussi: 0,
      nbQuestionTotal: 0,
      exercicesStatus: []
    });
  }
}

describe('DashboardEtudiantComponent', () => {
  let component: DashboardEtudiantComponent;
  let fixture: ComponentFixture<DashboardEtudiantComponent>;
  let mockGroupeCoursService: MockGroupeCoursService;
  let mockStatusService: MockStatusService;
  let router: Router;

  beforeEach(async () => {
    mockGroupeCoursService = new MockGroupeCoursService();
    mockStatusService = new MockStatusService();

    await TestBed.configureTestingModule({
      declarations: [DashboardEtudiantComponent],
      imports: [HttpClientModule, RouterTestingModule],
      providers: [
        { provide: GroupeCoursService, useValue: mockGroupeCoursService },
        { provide: StatusService, useValue: mockStatusService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardEtudiantComponent);
    component = fixture.componentInstance;

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait retourner vrai si toutes les statistiques sont à 0', () => {
    const result = component.valeursDefaut({ enCours: 0, nonCommence: 0, termine: 0 });
    expect(result).toBeTrue();
  });

  it('devrait retourner faux si au moins une statistique n\'est pas à 0', () => {
    const result = component.valeursDefaut({ enCours: 1, nonCommence: 0, termine: 0 });
    expect(result).toBeFalse();
  });

  it('devrait naviguer vers les détails d\'une activité avec activiteDetails', () => {
    component.activiteDetails(1);
    expect(router.navigate).toHaveBeenCalledWith(['/etudiant/groupecours/afficher', 1]);
  });

  it('devrait récupérer les groupes cours et construire les statistiques (via ngOnInit)', async () => {
    spyOn(mockGroupeCoursService, 'getGroupesDeEtudiant').and.callThrough();
    spyOn(component, 'construireGroupeCoursStats').and.callThrough();

    component.ngOnInit();

    expect(mockGroupeCoursService.getGroupesDeEtudiant).toHaveBeenCalled();
    expect(component.groupeCours.length).toBe(2);
    expect(component.construireGroupeCoursStats).toHaveBeenCalled();
  });

  it('devrait gérer une erreur lors de la récupération des groupes cours', () => {
    spyOn(mockGroupeCoursService, 'getGroupesDeEtudiant').and.returnValue(
      throwError(() => new Error('Erreur API'))
    );
    spyOn(console, 'error');

    component.ngOnInit();

    expect(mockGroupeCoursService.getGroupesDeEtudiant).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      'Erreur lors du fetch pour avoir les groupe cours d\'un étuiant',
      jasmine.any(Error)
    );
  });
});
