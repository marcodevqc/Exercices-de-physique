import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { GroupeCours } from '../../../models/groupe-cours';
import { Subscription } from 'rxjs';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Activite } from '../../../models/activite';

@Component({
  selector: 'app-groupe-cours-activites',
  templateUrl: './groupe-cours-activites.component.html',
  styleUrls: ['./groupe-cours-activites.component.css']
})
export class GroupeCoursActivitesComponent implements OnInit, OnDestroy {
  @Input() groupeCoursId!: number;
  coursCode!: string;
  groupeNumber!: number;
  groupeCour: GroupeCours | undefined;
  activites: Activite[] = [];// Liste des activités
  activites_originale: Activite[] = [];// Liste des activités par défaut
  searchText = '';

  // Subscription to store the observable subscription
  private getGroupCoursSub: Subscription | undefined;
  private getActiviteSub: Subscription | undefined;

  constructor(private route: ActivatedRoute, private groupeCoursService: GroupeCoursService, private activiteService: ActiviteService) { }

  ngOnInit(): void {
    // Get groupeCoursId from the route parameter if not provided directly
    if (!this.groupeCoursId) {
      this.groupeCoursId = Number(this.route.snapshot.paramMap.get('id'));
    }

    // Fetch les activités publiques ou celles de l'auteur (ID hardcoded to 1 for now)
    this.getActiviteSub = this.activiteService.getPublicOrAuthorActivities("02c5236d-ca42-48f6-9ea1-c57d11c46604").subscribe(
      (data: Activite[]) => {
        this.activites = data.filter((activite: Activite) => activite.groupeCoursId !== this.groupeCoursId);
      },
      (error) => {
        console.error('Erreur activite service:', error);
      }
    );

    // Fetch the group course details using the id
    this.getGroupCoursSub = this.groupeCoursService.getGroupeCoursById(this.groupeCoursId).subscribe(
      (groupeCours: GroupeCours) => {
        this.coursCode = groupeCours.code;
        this.groupeNumber = groupeCours.numgroupe;
        this.groupeCour = groupeCours;
      },
      (error) => {
        console.error('Failed to fetch group course details', error);
      }
    );
  }

  /**
 * Méthode pour filtrer la liste des activités
 * @param filtre
 */
  filtrerListe(filtre: string): void {
    // faire une copie de la liste par defaut
    if (this.activites_originale.length <= 0) {
      this.activites_originale = [...this.activites]
    }
    // filtrer la liste
    switch (filtre) {
      case 'alpha-asc':
        this.filtrerOrdreAlphabetique('asc');
        break
      case 'alpha-desc':
        this.filtrerOrdreAlphabetique('desc');
        break
      case 'defaut':
        this.filtrerParDefaut();
        break
      default:
        break
    }
  }

  /**
   * Méthode pour filtrer la liste par ordre alphabétique
   * soit asc = croissant & desc = décroissant
   * @param ordre
   */
  filtrerOrdreAlphabetique(ordre: string): void {
    switch (ordre) {
      case 'asc':
        this.activites.sort((a, b) => a.nom.localeCompare(b.nom));
        break
      case 'desc':
        this.activites.sort((a, b) => b.nom.localeCompare(a.nom));
        break
      default:
        break
    }
  }

  /**
   * Méthode pour filtrer la liste par défaut avec les numéro des activités
   */
  filtrerParDefaut(): void {
    this.activites = [...this.activites_originale];
  }

  // Properly implement ngOnDestroy to unsubscribe from the subscription
  ngOnDestroy(): void {
    if (this.getGroupCoursSub) {
      this.getGroupCoursSub.unsubscribe();  // Clean up subscription
    }

    if (this.getActiviteSub) {
      this.getActiviteSub.unsubscribe(); // Clean up
    }
  }
}
