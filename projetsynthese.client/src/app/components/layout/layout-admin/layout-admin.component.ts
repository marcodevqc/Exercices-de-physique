import { Component } from '@angular/core';
import { NavBarContent } from '../view-models/nav-bar-content';
import { Notification } from '../../../models/notification';
import { NotificationService } from '../../../services/notification/notification.service'
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-layout-admin',
  templateUrl: './layout-admin.component.html',
  styleUrl: './layout-admin.component.css'
})
export class LayoutAdminComponent {
  notificationSub: Subscription | undefined;
  public notifications: Notification[] = [];
  now: Date;
  isNouvelleNotification: boolean = false;


  constructor(
    private notificationService: NotificationService,
  ) { this.now = new Date(); }

  ngOnInit(): void {
    this.notificationSub = this.notificationService.getNotifications().subscribe(
      (result) => {
        this.notifications = result;

        this.filtrerNotificationsPublies();
      },
      (error) => {
        console.log(error);
      }
    );
  }

  filtrerNotificationsPublies(): void {
    console.log("rentre dans filtre");
    this.notifications = this.notifications.filter(notification => {
      // Logique ajusté pour présentation clients TODO: à changer s'il y a des mises a jour
      if (notification.activiteId != undefined) {
        notification.lien = "/enseignant/groupecours/" + notification.activite?.groupeCoursId + "/activite/" + notification.activiteId + "/exercices"
      }
      else { notification.lien = "/enseignant" }
        // Si la date est nulle ou indéfinie, garder la notification
        console.log("message: " + notification.message + " id: " + notification.id + " date: " + notification.date + " activitenom: " + notification.activite?.nom);
      if (!notification.date) {
        return true;
      }

      // Convertir la date en objet Date (si non déjà null)
      const postDate = new Date(notification.date);

      // Vérifier si la date est passée
      const aEtePublie = this.isDateInPast(postDate);

      // Retourner true si la notification a été publiée
      return aEtePublie;
    })
    console.log(this.notifications);

    for (var i = 0; i < this.notifications.length; i++) {
      if (!this.notifications[i].vu) {
        this.isNouvelleNotification = true;
      }
    }
  }

  /**
* Vérifier si une date donnée est dans le passé.
* @param dateToCheck La date à vérifier.
* @returns true si la date est dans le passé, sinon false.
*/
  isDateInPast(dateToCheck: Date): boolean {
    const [pubDay, pubTime] = this.splitDateAndTime(dateToCheck);
    const [currentDay, currentTime] = this.splitDateAndTime(this.now);

    // Comparer à la fois le jour et l'heure
    return (pubDay < currentDay) || (pubDay === currentDay && pubTime <= currentTime);
  }

  /**
* Extraire le jour et l'heure d'une date donnée.
* @param date La date à traiter.
* @returns Un tableau contenant le jour au format YYYY-MM-DD et l'heure au format HH:MM:SS.
*/
  splitDateAndTime(date: Date): [string, string] {

    const date1 = new Date(date)

    const day = date1.toISOString().split('T')[0]; // Extraire la partie YYYY-MM-DD
    const time = date1.toISOString().split('T')[1].split('.')[0]; // Extraire la partie HH:MM:SS
    return [day, time];

  }

  public navBarContent: NavBarContent = {
    title: {
      text: 'Exercices de Physique',
      link: '/admin',
      icon: ''
    },
    links: [
      {
        text: 'Accueil',
        link: '/admin',
        icon: ''
      },
      {
        text: 'Étudiants',
        link: '/admin/etudiants',
        icon: ''
      },
      {
        text: 'Enseignants',
        link: '/admin/enseignants',
        icon: ''
      },
      {
        text: 'Gestion groupes',
        link: '/admin/groupecours',
        icon: ''
      },
      {
        text: 'Gestion de rôles',
        link: '/admin/gestionroles',
        icon: ''
      }
    ],
    dropdown: [
      {
        text: 'Changer en enseignant',
        link: '/enseignant',
        icon: ''
      }
    ]
  }
}
