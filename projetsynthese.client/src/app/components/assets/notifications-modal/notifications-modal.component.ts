import { Component, ElementRef, ViewChild } from '@angular/core';
import { Notification } from '../../../models/notification';
import { NotificationService } from '../../../services/notification/notification.service';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Activite } from '../../../models/activite';
import { Subscription, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-notifications-modal',
  templateUrl: './notifications-modal.component.html',
  styleUrl: './notifications-modal.component.css'
})


export class NotificationsModalComponent {
  @ViewChild('notificationsModal') notificationsModal!: ElementRef;
  ListeNotifications: Notification[] = [];
  private NotificationSub: Subscription | undefined;
  private ActiviteSub: Subscription | undefined;
  activite: Activite | undefined;
  constructor(
    private notificationService: NotificationService,
    private activiteService: ActiviteService,
  ) { }

  ngOnInit() {
    // Récupérer les notifications
    this.NotificationSub = this.notificationService.getNotifications().subscribe(
      (notifications) => {
        this.ListeNotifications = notifications;

        // Filtrer les notifications qui ont un activiteId
        const notificationsAvecActiviteId = this.ListeNotifications.filter(n => n.activiteId != null);

        // Créer un tableau d'observables pour récupérer les activités
        const RequeteActivite = notificationsAvecActiviteId.map(notification => {
          return this.activiteService.getActiviteById(notification.activiteId!).pipe(
            map(activite => {
              // Associer l'activité à la notification
              notification.activite = activite;
              return notification;
            })
          );
        });

        // Utiliser forkJoin pour attendre que toutes les requêtes soient terminées
        forkJoin(RequeteActivite).subscribe(
          (notificationsAvecActivites) => {
            // Mettre à jour la liste des notifications avec les activités
            this.ListeNotifications = [...notificationsAvecActivites];
          },
          (error) => {
            console.error("Erreur trouvant les activités des notifications: ", error);
          }
        );
      },
      (error) => {
        console.error("Erreur trouvant les notifications: ", error);
      }
    );
  }


  openModal(): void {
    // Rechercher le bouton de la nav-bar par un sélecteur unique (ici 'Notifications')
    const button = document.querySelector('.notifications');

    if (button) {
      // Trouver les coordonnées du bouton "notifications"
      const rect = button.getBoundingClientRect();
      const top = rect.bottom + window.scrollY;
      const right = rect.right + window.scrollX;

      // Initialiser le modal
      const modal = new bootstrap.Modal(this.notificationsModal.nativeElement);
      modal.show();

      // Modification de la transparence du backdrop du modal
      const backdrop = document.querySelector('.modal-backdrop');
      if (backdrop) {
        backdrop.setAttribute('style', 'background-color: rgba(0, 0, 0, 0);');
      }

      // Modification de la position du modal avec les coordonnées du bouton
      const modalDialog = this.notificationsModal.nativeElement.querySelector('.modal-dialog');
      if (modalDialog) {
        modalDialog.setAttribute(
          'style',
          `position: absolute; top: ${top - 30}px; left: ${right - 510}px; calc(100% - 120px);` // Hauteur du modal à 100%
        );
      }
    }
  }


  closeModal(): void {
    const modal = bootstrap.Modal.getInstance(this.notificationsModal.nativeElement);
    if (modal) {
      modal.hide();
    }
  }
}
