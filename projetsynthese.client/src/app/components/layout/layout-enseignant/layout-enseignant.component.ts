import { Component } from '@angular/core';
import { NavBarContent} from '../view-models/nav-bar-content';
import { Notification } from '../../../models/notification';
import { NotificationService } from '../../../services/notification/notification.service'
import { EnseignantService } from '../../../services/enseignant/enseignant.service'
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-layout-enseignant',
  templateUrl: './layout-enseignant.component.html',
  styleUrl: './layout-enseignant.component.css'
})
export class LayoutEnseignantComponent {
  public notifications: Notification[] = [];
  now: Date;
  isNouvelleNotification: boolean = false;
  isAdmin: Boolean = false; // Change to `boolean` for clarity
  private subscriptions = new Subscription();

  navBarContent: NavBarContent = {
    title: {
      text: 'Exercices de Physique',
      link: '/enseignant',
      icon: ''
    },
    links: [
      {
        text: 'Accueil',
        link: '/enseignant',
        icon: ''
      },
      {
        text: 'Mes groupes',
        link: '/enseignant/mesgroupes',
        icon: ''
      },
      {
        text: 'Mes Activités et Exercices',
        link: '/enseignant/mon-historique',
        icon: ''
      }
    ],
    dropdown: [] // Initialisez avec un tableau vide
  };

  constructor(
    private notificationService: NotificationService,
    private enseignantService: EnseignantService
  ) {
    this.now = new Date();
  }

  ngOnInit(): void {
    // Initialisation des notifications
    this.subscriptions.add(this.notificationService.getNotifications().subscribe(
      (result) => {
        this.notifications = result;
        this.filtrerNotificationsPublies();
      },
      (error) => {
        console.log(error);
      }
    ));
    

    this.subscriptions.add(this.enseignantService.getisAdmin().subscribe(
      (result) => {
        this.isAdmin = result;

        // Mettre à jour le dropdown de la navbar en fonction de isAdmin
        if (this.isAdmin) {
          this.navBarContent.dropdown = [
            {
              text: 'Changer en admin',
              link: '/admin',
              icon: ''
            }
          ];
        } else {
          this.navBarContent.dropdown = [];
        }
      },
      (error) => {
        console.log(error);
      }
    ));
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

  // Nettoyage des abonnements lors de la destruction du composant
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe(); // Désabonne tous les abonnements d'un coup
  }
}
