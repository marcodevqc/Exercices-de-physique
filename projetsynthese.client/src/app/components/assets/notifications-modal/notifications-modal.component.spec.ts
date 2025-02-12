import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NotificationsModalComponent } from './notifications-modal.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

//test notifiacations modal
describe('NotificationsModalComponent', () => {
  let component: NotificationsModalComponent;
  let fixture: ComponentFixture<NotificationsModalComponent>;


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificationsModalComponent],
      imports: [
        HttpClientTestingModule,
        FormsModule],
      providers: [{
        provide: ActivatedRoute,
        useValue: {
          paramMap: of({ get: () => '1' })
        }
      }]
     
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  //On test que la méthode getNotifications a bien été appelée lorsque le composant s'initialise.
  it('should appel de getNotification de NotificationService', () => {
    
    const notificationServiceSpy = spyOn(component['notificationService'], 'getNotifications').and.callThrough();

    
    component.ngOnInit(); // Appeler ngOnInit pour déclencher l'appel du service

    // Vérifier que getNotifications a été appelé
    expect(notificationServiceSpy).toHaveBeenCalled();
  });
});
