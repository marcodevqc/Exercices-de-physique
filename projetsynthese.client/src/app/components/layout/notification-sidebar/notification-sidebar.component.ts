import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Notification } from '../../../models/notification';
import { Subscription } from 'rxjs';
import { NotificationService } from '../../../services/notification/notification.service'
@Component({
  selector: 'app-notification-sidebar',
  templateUrl: './notification-sidebar.component.html',
  styleUrl: './notification-sidebar.component.css'
})
export class NotificationSidebarComponent implements OnInit {
  @Input() public notifications!: Notification[];
  @Input() public notificationBtn!: HTMLElement;
  @ViewChild('showBtn') showBtn!: ElementRef;

  constructor(private notificationService: NotificationService){}

  ngOnInit(): void {
    if (this.notificationBtn) {
      this.notificationBtn.addEventListener("click", () => {
        this.showBtn.nativeElement.click();
      });
    }
  }

  markAsRead(notification: any, event: MouseEvent): void {
    // Empêche le comportement par défaut du lien routerLink si nécessaire
    if (event) {
      event.stopPropagation();
    }

    // Vérifier si la notification n'est pas déjà lue
    if (!notification.vu) {
      notification.vu = true; // Mettre à jour localement

      // Envoyer une mise à jour au backend
      this.notificationService.MarquerVu(notification.id).subscribe(
        () => {
          console.log(`Notification ${notification.id} marquée comme lue.`);
        },
        (error) => {
          console.error(`Erreur lors de la mise à jour de la notification : ${error}`);
        }
      );
    }
  }

  /**
   * Click sur le X d'une notification retire la notification de la liste et de la base de données.
   * @param notification
   * @param event
   */
  public removeNotification(notification: Notification, event: MouseEvent) {
    event.stopPropagation();
    this.notifications = this.notifications.filter(n => n !== notification);

    this.notificationService.effacerNotification(notification.id).subscribe(
      () => {
        console.log(`Notification ${notification.id} effacée.`);
      },
      (error) => {
        console.error(`Erreur lors de la suppression de la notification : ${error}`);
      }
    );
  }
}
