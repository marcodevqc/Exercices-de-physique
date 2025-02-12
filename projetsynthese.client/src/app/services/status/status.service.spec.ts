import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StatusService } from './status.service';
import { InstanceStatus, StatusActivite, StatusExercice } from '../../models/status';
import { GroupeStats } from '../../models/groupe-stats';

describe('StatusService', () => {
  let service: StatusService;
  let httpMock: HttpTestingController;

  const apiUrl = 'https://localhost:7117/api/Status';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StatusService]
    });

    service = TestBed.inject(StatusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Ensure no outstanding requests are left
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getActivitesStatus', () => {
    it('should fetch a list of StatusActivite', () => {
      // Arrange
      const mockActivites: StatusActivite[] = [
        { activiteId: 1, nbQuestionTotal: 10, nbQuestionReussi: 8, activiteStatus: InstanceStatus.EnCours, exercicesStatus: [] },
        { activiteId: 2, nbQuestionTotal: 10, nbQuestionReussi: 8, activiteStatus: InstanceStatus.EnCours, exercicesStatus: [] }
      ];

      // Act
      service.getActivitesStatus().subscribe((data) => {
        // Assert
        expect(data.length).toBe(2);
        expect(data).toEqual(mockActivites);
      });

      const req = httpMock.expectOne(`${apiUrl}/statusActivites`);
      expect(req.request.method).toBe('GET');
      req.flush(mockActivites);
    });
  });

  describe('getActiviteStatus', () => {
    it('should fetch a single StatusActivite', () => {
      // Arrange
      const mockActivite: StatusActivite = { activiteId: 1, nbQuestionTotal: 10, nbQuestionReussi: 8, activiteStatus: InstanceStatus.EnCours, exercicesStatus: [] };

      // Act
      service.getActiviteStatus(1).subscribe((data) => {
        // Assert
        expect(data).toEqual(mockActivite);
      });

      const req = httpMock.expectOne(`${apiUrl}/1/statusActivite`);
      expect(req.request.method).toBe('GET');
      req.flush(mockActivite);
    });
  });

  describe('getExerciceStatus', () => {
    it('should fetch a single StatusExercice', () => {
      // Arrange
      const mockExercice: StatusExercice = { exerciceId: 1, nbQuestionTotal: 10, nbQuestionReussi: 8, exerciceStatus: InstanceStatus.EnCours };

      // Act
      service.getExerciceStatus(1).subscribe((data) => {
        // Assert
        expect(data).toEqual(mockExercice);
      });

      const req = httpMock.expectOne(`${apiUrl}/1/statusExercice`);
      expect(req.request.method).toBe('GET');
      req.flush(mockExercice);
    });
  });

  describe('updateStatus', () => {
    it('should update the status and emit a new value', (done) => {
      // Arrange
      const newStatus: StatusActivite = {
        activiteId: 1,
        nbQuestionTotal: 10,
        nbQuestionReussi: 8,
        activiteStatus: InstanceStatus.EnCours,
        exercicesStatus: []
      };

      // Act
      const subscription = service.status$.subscribe((status) => {
        if (status) {
          // Assert
          expect(status).toEqual(newStatus);
          subscription.unsubscribe();
          done();
        }
      });

      service.updateStatus(newStatus);
    });
  });

  describe('getActivitesStatusEnseignant', () => {
    it('devrait récupérer la liste des statistiques des activités pour un enseignant', () => {
      // Arrange
      const mockGroupeStats: GroupeStats[] = [
        {
          groupeId: 1,
          groupeNom: 'Groupe A',
          stats: { EnCours: 5, AFaire: 3, Reussi: 2 }
        },
        {
          groupeId: 2,
          groupeNom: 'Groupe B',
          stats: { EnCours: 2, AFaire: 4, Reussi: 6 }
        }
      ];

      // Act
      service.getActivitesStatusEnseignant().subscribe((data) => {
        // Assert
        expect(data.length).toBe(2);
        expect(data).toEqual(mockGroupeStats);
      });

      // Simulez une requête HTTP
      const req = httpMock.expectOne(`${apiUrl}/statusEnseignant`);
      expect(req.request.method).toBe('GET');
      req.flush(mockGroupeStats);
    });
  });

});
