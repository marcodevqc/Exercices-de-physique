import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Activite } from '../../../models/activite';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { InstanceStatus, StatusActivite } from '../../../models/status';
import { StatusService } from '../../../services/status/status.service';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';


@Component({
  selector: 'app-activite-liste',
  templateUrl: './activite-liste.component.html',
  styleUrl: './activite-liste.component.css'
})
export class ActiviteListeComponent implements OnInit, OnDestroy {

  @Input() groupeActivites?: Activite[] = [];
  activites: Activite[] = [];
  activitesStatus: StatusActivite[] = [];
  filteredActivites: Activite[] = [];
  currentUrl!: string;
  private subscription!: Subscription;
  now: Date;

  constructor(
    private activiteService: ActiviteService,
    private groupeService: GroupeCoursService,
    private statusService: StatusService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.now = new Date();
  }

  /**
   * Initialisation du composant
   */
  ngOnInit(): void {

    const activite_id = Number(this.route.snapshot.paramMap.get('id'));

    // Si groupeActivites est passer par le component parent GroupeCours, utiliser cela
    if (this.groupeActivites && activite_id) {
      this.activites = this.groupeActivites;
      this.filterActivites();  // Filtrer avec les dates de publications et date d'échéance
    } else {
      // Récupérer les groupes de l’étudiant avec l’ID
      this.groupeService.getGroupesDeEtudiant().subscribe(
        (studentGroups) => {
          const groupeIds = studentGroups.map(group => group.id);

          this.subscription = this.activiteService.getActivite().subscribe(
            (data) => {
              // Filtrer les activités pour ne conserver que celles des groupes de l’étudiant
              this.activites = data.filter((activite) => {
                return activite.groupeCoursId && groupeIds.includes(activite.groupeCoursId)
              });   
              this.filterActivites(); // Appliquer les filtres de publication et d'échéance
            },
            (error) => {
              console.log('Erreur lors de la récupération des activités', error);
            }
          );
        },
        (error) => {
          console.log('Erreur lors de la récupération des groupes de l’étudiant', error);
        }
      );
    }

    // Fetch les status d'activité
    this.subscription = this.statusService.getActivitesStatus().subscribe(
      (data) => {
        this.activitesStatus = data;
      },
      (error) => {
        console.log('error', error);
      }
    );
  }

  /**
   * Retourne le status d'une activité de la liste des status
   * @param activiteId à trouvé
   * @returns status
   */
  getStatusFromActiviteId(activiteId: number): InstanceStatus | undefined {
    const activite = this.activitesStatus.find(activite => activite.activiteId === activiteId);
    return activite ? activite.activiteStatus : undefined;
  }

  /**
 * Filtrer les activités selon la date de publication.
 * Cette méthode permet de filtrer les activités en fonction de leur date de publication
 * et de leur date d'échéance. Les activités sans date de publication seront considérées
 * comme déjà publiées.
 */
  filterActivites(): void {
    this.filteredActivites = this.activites.filter(activite => {
      // Gérer les dates nullable : datePublication et dateEcheance
      if (!activite.datePublication ) {
        return true; // Afficher l'activité si les deux dates sont nulles
      }

      // Si datePublication est nulle, considérer qu'elle est déjà publiée
      const postDate = activite.datePublication ? new Date(activite.datePublication) : null;

      // Si datePublication est nulle, considérer qu'elle a été publiée ; même logique pour dateEcheance
      const isPublished = postDate ? this.isDateInPast(postDate) : true;

      // Si les deux conditions sont vraies, retourner l'activité
      return  isPublished;
    });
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

  /**
   * Vérifier si la date d'échéance est inférieur à aujourd'hui
   * Si oui, return vrai et l'afficher en rouge dans le html
   * @param activiteDate La date d'échéance de l'activité
   * @returns si la date est dans le passé
   */
  isDateEcheanceInPast(activiteDate: Date): boolean {
    if (!activiteDate) {
      return false; // Retourne faux si la date est nulle ou indéfinie
    }

    const [echeanceDay, echeanceTime] = this.splitDateAndTime(activiteDate);
    const [currentDay, currentTime] = this.splitDateAndTime(this.now);

    // Compare à la fois la date et l'heure
    return (echeanceDay < currentDay) || (echeanceDay === currentDay && echeanceTime <= currentTime);
  }

  // Fonction pour convertir une date ISO en format "dd/MMMM/yyyy à HH:mm" avec un ajustement GMT-5
  convertToString(date: Date | undefined): string {
    if (!date) {
      return 'N/A'; // Ou toute autre valeur par défaut pour indéfini
    }

    const date1 = new Date(date)

    // Récupère le jour, le mois, l'année de la date ajustée en GMT-5
    const day = date1.getDate().toString().padStart(2, '0');
    const month = date1.toLocaleString('default', { month: 'long' });
    const year = date1.getFullYear();

    // Récupère l'heure sous le format HH:mm
    const hours = date1.getHours().toString().padStart(2, '0');
    const minutes = date1.getMinutes().toString().padStart(2, '0');

    // Combine la date et l'heure formatées
    return `${day}/${month}/${year} à ${hours}:${minutes}`;
  }
    
  /**
   *Naviguer vers la page de détail d'une activite
   * @param id
   */
  goToActivite(id: number) {
    this.router.navigate([`/etudiant/activite/${id}`]); //vers un page detail
  }

  /**
   * Unsubscribe de la subscription
   */
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }
}
