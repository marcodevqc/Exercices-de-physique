import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationSidebarComponent } from './notification-sidebar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

describe('NotificationSidebarComponent', () => {
  let component: NotificationSidebarComponent;
  let fixture: ComponentFixture<NotificationSidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificationSidebarComponent],
      imports: [HttpClientTestingModule, RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should afficher la liste de notifications', () => {
    // Mock notifications
    component.notifications = [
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
      }]
    fixture.detectChanges(); // Met à jour le DOM avec les nouvelles données

    const notificationElements = fixture.nativeElement.querySelectorAll('.card');
    expect(notificationElements.length).toBe(2); // Vérifiez que deux notifications sont affichées
    expect(notificationElements[0].textContent).toContain('Activité à remettre dans 2 jours');
    expect(notificationElements[1].textContent).toContain('Activité à remettre dans 4 jours');
  });

  it('should marquer la notificaiton comme vu', () => {
    const notification = {
      id: 1,
      message: "Activité à remettre dans 2 jours",
      activiteId: 1,
      date: new Date("2024-10-04T21:12:00.4133998"),
      lien: "/",
      vu: false
    };

    // Spy la méthode MarquerVu du service
    const serviceSpy = spyOn(component['notificationService'], 'MarquerVu').and.callThrough();

    component.markAsRead(notification, new MouseEvent('click'));

    expect(notification.vu).toBeTrue(); // Vérifie que l'état local est mis à jour
    expect(serviceSpy).toHaveBeenCalledWith(notification.id); // Vérifie que le service est appelé avec le bon ID
  });


  it('should suppprimer une notification', () => {
    // Mock des notifications
    component.notifications = [
      { id: 1, message: "Notification 1", activiteId: 1, date: new Date(), lien: "/", vu: false },
      { id: 2, message: "Notification 2", activiteId: 1, date: new Date(), lien: "/", vu: false }
    ];

    const notificationToRemove = component.notifications[0];

    // Spy la méthode effacerNotification du service
    const serviceSpy = spyOn(component['notificationService'], 'effacerNotification').and.callThrough();

    component.removeNotification(notificationToRemove, new MouseEvent('click'));

    // Vérifie que la notification est supprimée localement
    expect(component.notifications.length).toBe(1);
    expect(component.notifications).not.toContain(notificationToRemove);

    // Vérifie que le service est appelé avec le bon ID
    expect(serviceSpy).toHaveBeenCalledWith(notificationToRemove.id);
  });
});
