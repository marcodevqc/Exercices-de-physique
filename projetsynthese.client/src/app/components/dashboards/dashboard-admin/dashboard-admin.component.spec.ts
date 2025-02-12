import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { DashboardAdminComponent } from './dashboard-admin.component';
import { AdminService } from '../../../services/admin/admin.service';
import { Router } from '@angular/router';

// Mock de AdminService
class MockAdminService {
  getStatistics() {
    return of({
      groupesCours: { actifs: 1, archives: 2, total: 3 },
      enseignants: { total: 4 },
      etudiants: { total: 5 },
      administrateurs: { total: 2 }
    });
  }
}

describe('DashboardAdminComponent', () => {
  let component: DashboardAdminComponent;
  let fixture: ComponentFixture<DashboardAdminComponent>;
  let mockAdminService: MockAdminService;
  let router: Router;

  beforeEach(async () => {
    mockAdminService = new MockAdminService();

    await TestBed.configureTestingModule({
      declarations: [DashboardAdminComponent],
      imports: [HttpClientModule, RouterTestingModule],
      providers: [{ provide: AdminService, useValue: mockAdminService }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardAdminComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait récupérer les statistiques administratives au démarrage', () => {
    spyOn(mockAdminService, 'getStatistics').and.callThrough();

    component.ngOnInit();

    expect(mockAdminService.getStatistics).toHaveBeenCalled();
    expect(component.adminStatistics.groupesCours.actifs).toBe(1);
    expect(component.adminStatistics.groupesCours.archives).toBe(2);
    expect(component.adminStatistics.groupesCours.total).toBe(3);
    expect(component.adminStatistics.enseignants.total).toBe(4);
    expect(component.adminStatistics.etudiants.total).toBe(5);
    expect(component.adminStatistics.administrateurs.total).toBe(2);
  });

  it('devrait gérer une erreur lors de la récupération des statistiques administratives', () => {
    spyOn(mockAdminService, 'getStatistics').and.returnValue(
      throwError(() => new Error('API error'))
    );
    spyOn(console, 'error');

    component.avoirStatsAdmin();

    expect(mockAdminService.getStatistics).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      'Erreur lors de la récuperation des données pour l\'admin: ',
      jasmine.any(Error)
    );
  });

  it('devrait naviguer vers la route correcte lors du clic sur la carte des groupes', () => {
    const navigateSpy = spyOn(router, 'navigate');

    component.onClickCarteGroupes();

    expect(navigateSpy).toHaveBeenCalledWith(['admin/groupecours']);
  });

  it('devrait naviguer vers la route correcte lors du clic sur la carte des enseignants', () => {
    const navigateSpy = spyOn(router, 'navigate');

    component.onClickCarteEnseignants();

    expect(navigateSpy).toHaveBeenCalledWith(['admin/enseignants']);
  });

  it('devrait naviguer vers la route correcte lors du clic sur la carte des étudiants', () => {
    const navigateSpy = spyOn(router, 'navigate');

    component.onClickCarteEtudiants();

    expect(navigateSpy).toHaveBeenCalledWith(['admin/etudiants']);
  });
});
