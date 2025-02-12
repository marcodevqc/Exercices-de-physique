import { TestBed } from '@angular/core/testing';
import { AdminService } from './admin.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EnseignantDto } from '../../models/DTOs/enseignant-dto';
import { UpdateAdminRoleDto } from '../../models/DTOs/update-admin-role-dto';
import { AdminStatistics } from '../../models/admin-statistics';

describe('AdminService', () => {
  let service: AdminService;
  let httpMock: HttpTestingController;
  const baseUrl = 'https://localhost:7117/api/Admin';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('devrait récupérer la liste des enseignants', () => {
    const mockEnseignants: EnseignantDto[] = [{
      id: 1,
      utilisateurId: 'user123',
      noEnseignant: 'ENS001',
      nom: 'Dubois',
      prenom: 'Jean'
    }];

    service.getEnseignants().subscribe(enseignants => {
      expect(enseignants).toEqual(mockEnseignants);
    });

    const req = httpMock.expectOne(`${baseUrl}/Enseignants`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(mockEnseignants);
  });

  it('devrait gérer l\'erreur lors de la récupération des enseignants', () => {
    service.getEnseignants().subscribe({
      error: (error) => {
        expect(error.message).toBe('Erreur lors de la récupération des enseignants');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/Enseignants`);
    req.error(new ErrorEvent('Network error'));
  });

  it('devrait mettre à jour le rôle administrateur d\'un enseignant', () => {
    const updateDto: UpdateAdminRoleDto = {
      utilisateurId: 'user123',
      isAdmin: true
    };

    service.updateRoleAdministrateurEnseignant(updateDto).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/UpdateRole`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(null);
  });

  it('devrait gérer l\'erreur lors de la mise à jour du rôle administrateur', () => {
    const updateDto: UpdateAdminRoleDto = {
      utilisateurId: 'user123',
      isAdmin: true
    };

    service.updateRoleAdministrateurEnseignant(updateDto).subscribe({
      error: (error) => {
        expect(error.message).toBe('Erreur durant le changement des permissions');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/UpdateRole`);
    req.error(new ErrorEvent('Network error'));
  });

  it('devrait retourner les statistiques', () => {
    const mockStatistics: AdminStatistics = {
      groupesCours: {
        total:22,
        actifs: 12,
        archives: 13
      },
      enseignants: {
        total: 12
      },
      etudiants: {
        total: 12
      },
      administrateurs: {
        total: 2
      }
    };

    service.getStatistics().subscribe({
      next: (statistics) => {
        expect(statistics).toEqual(mockStatistics);
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/statistics`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(mockStatistics);
  });

  it('devrait géré l\'erreur lorsque le retourn échoue', () => {
    service.getStatistics().subscribe({
      error: (error) => {
        expect(error.message).toBe("Erreur lors de la réception des stats pour l'admin");
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/statistics`);
    req.error(new ErrorEvent('API Error'));
  });
});
