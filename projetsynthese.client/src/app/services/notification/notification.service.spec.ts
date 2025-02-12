import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NotificationService } from './notification.service';
import { Notification } from '../../models/notification';

describe('NotificationService', () => {
  let service: NotificationService;
  let httpMock: HttpTestingController;

  const mockNotifications: Notification[] = [
    {
      id: 1,
      message: "Activité à remettre dans 2 jours",
      activiteId: 1,
      date: new Date("2024-10-04T21:12:00.4133998"),
      lien: "/",
      vu: false
    },
    {
      id: 2,
      message: "Activité à remettre dans 4 jours",
      activiteId: 1,
      date: new Date("2024-10-06T21:12:00.4134007"),
      lien: "/",
      vu: false
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule], 
      providers: [NotificationService],
    });
    service = TestBed.inject(NotificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retourner la liste des notifications', () => {
    service.getNotifications().subscribe((data) => {
      expect(data).toEqual(mockNotifications);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Notification');
    expect(req.request.method).toBe('GET');
    req.flush(mockNotifications); 
  });

  it('should delete a notification by ID', () => {
    const notificationId = 1;

    service.effacerNotification(notificationId).subscribe((response) => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Notification/${notificationId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  afterEach(() => {
    httpMock.verify(); // Vérifier que tous les appels HTTP sont bien terminés
  });
});
