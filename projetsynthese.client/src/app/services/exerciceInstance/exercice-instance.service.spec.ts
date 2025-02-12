import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExerciceInstanceService } from './exercice-instance.service';
import { ExerciceInstance } from '../../models/exercice-instance';
import { InstanceStatus } from '../../models/status';

describe('ExerciceInstanceService', () => {
  let service: ExerciceInstanceService;
  let httpMock: HttpTestingController;
  const baseUrl = 'https://localhost:7117/api/ExerciceInstance';

  // Mock data
  const mockExerciceInstance: ExerciceInstance = {
    id: 1,
    exerciceId: 1,
    utilisateurId: '0001',
    dateGenere: new Date(),
    status: InstanceStatus.AFaire
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ExerciceInstanceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get existing exercise when nouvelleInstance is false', () => {
    const exerciceId = 1;
    const nouvelleInstance = false;

    service.getExerciceOrGenerate(exerciceId, nouvelleInstance).subscribe({
      next: (response) => {
        expect(response).toEqual(mockExerciceInstance);
      }
    });

    const req = httpMock.expectOne(
      `${baseUrl}/exercice/${exerciceId}?nouvelleInstance=false`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.params.get('nouvelleInstance')).toBe('false');
    req.flush(mockExerciceInstance);
  });

  it('should generate new exercise instance when nouvelleInstance is true', () => {
    const exerciceId = 1;
    const nouvelleInstance = true;

    service.getExerciceOrGenerate(exerciceId, nouvelleInstance).subscribe({
      next: (response) => {
        expect(response).toEqual(mockExerciceInstance);
      }
    });

    const req = httpMock.expectOne(
      `${baseUrl}/exercice/${exerciceId}?nouvelleInstance=true`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.params.get('nouvelleInstance')).toBe('true');
    req.flush(mockExerciceInstance);
  });
});
