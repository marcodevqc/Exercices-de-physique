import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActiviteService } from '../../../services/activite/activite.service';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { Exercice } from '../../../models/exercice';
import { Activite } from '../../../models/activite';
import { GroupeCours } from '../../../models/groupe-cours';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-groupe-cours-exercices',
  templateUrl: './groupe-cours-exercices.component.html',
  styleUrls: ['./groupe-cours-exercices.component.css']
})
export class GroupeCoursExercicesComponent implements OnInit, OnDestroy {
  activite: Activite | undefined;
  exercices: Exercice[] = [];
  exercices_original: Exercice[] = [];
  currentUrl: string | undefined;
  breadcrumbUrl: string | null = null;
  breadcrumbText: string | null = null;
  groupeId: number | null = null;
  groupeCours: GroupeCours | undefined;
  isLoading = false;

  private subscriptions: Subscription[] = [];// Liste pour les observables

  constructor(
    private activiteService: ActiviteService,
    private exerciceService: ExerciceService,
    private groupeCoursService: GroupeCoursService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  /**
   * Initialisation du composant. Récupère l'ID de l'activité depuis l'URL et détermine le rôle
   * de l'utilisateur en fonction de l'URL. Si un ID d'activité est présent, récupère les exercices
   * associés à cette activité.
   */
  ngOnInit(): void {
    if (this.router.url.startsWith("/etudiant")) {
      this.currentUrl = 'etudiant';
    }
    else if (this.router.url.startsWith("/enseignant")) {
      this.currentUrl = 'enseignant';
    }
    else if (this.router.url.startsWith("/admin")) {
      this.currentUrl = 'enseignant'; // la vue admin est similaire à la vue enseignant
    }

    const activiteId = this.route.snapshot.params['id'];
    this.groupeId = this.route.snapshot.params['groupeId']

    if (this.groupeId != null) {
      this.getGroupeById(this.groupeId);
    }
    

    if (activiteId != null || 0) {
      this.getExercicesByActiviteId(activiteId);
    }

    const redirectParam = this.route.snapshot.queryParamMap.get('redirectTo');
    if (redirectParam) {
      this.breadcrumbUrl = redirectParam;

      if (redirectParam == 'mesgroupes') {
        this.breadcrumbText = 'Mes Groupes'
      } else if (redirectParam == 'archive-activite') {
        this.breadcrumbText = 'Mes activités'
      } else if (redirectParam == 'mon-historique') {
        this.breadcrumbText = 'Mes activités et exercices'
      }
    }
  }

  getGroupeById(id: number): void {
    this.isLoading = true;
    const groupeSub = this.groupeCoursService.getGroupeCoursById(id).subscribe(
      data => {
        this.groupeCours = data;
        this.isLoading = false;
      },
      error => {
        console.log("Erreur lors de la récupération du groupe", error);
        this.isLoading = false;
      }
    );
    this.subscriptions
  }

  /**
   * Récupère les exercices pour une activité donnée à partir de son ID.
   * Si aucun exercice n'est trouvé, une vérification est faite pour éviter une erreur.
   * @param activiteId - L'ID de l'activité pour laquelle récupérer les exercices
   */
  getExercicesByActiviteId(activiteId: number): void {
    this.isLoading = true;
    const activiteSub = this.activiteService.getActiviteById(activiteId).subscribe(
      data => {
        this.activite = data;
        this.isLoading = false;

        if (this.activite && this.activite.exercices && this.activite.exercices.length === 0) {
          // Aucun exercice trouvé pour cette activité
        } else {
          this.exercices = this.activite?.exercices || [];
          this.isLoading = false;
        }
      },
      error => {
        console.log("Erreur lors de la récupération des exercices", error);
        this.isLoading = false;
      }
    );
    this.subscriptions.push(activiteSub)
  }

  /**
 * Méthode pour garder la liste d'exercice à jour après une suppression
 * @param id
 */
  onSupprimerExerciceSuccess(id: number) {
    // Fetch the group by id
    const miseAjourSub = this.activiteService.getActiviteById(id).subscribe(
      (data: Activite) => {
        this.activite = data;
        this.exercices = data.exercices || [];
      },
      (error) => {
        console.error('Error fetching group course', error);
      }
    );
    this.subscriptions.push(miseAjourSub);
  }

  /**
* Méthode pour filtrer la liste des exercices
* @param filtre
*/
  filtrerListe(filtre: string): void {
    // faire une copie de la liste par defaut
    if (this.exercices_original && this.exercices_original.length <= 0) {
      this.exercices_original = [...this.exercices]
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
        this.exercices.sort((a, b) => a.titre.localeCompare(b.titre));
        break
      case 'desc':
        this.exercices.sort((a, b) => b.titre.localeCompare(a.titre));
        break
      default:
        break
    }
  }

  /**
   * Méthode pour filtrer la liste par défaut avec les numéro des exercices
   */
  filtrerParDefaut(): void {
    this.exercices = [...this.exercices_original];
  }

  /**
   * Nettoie les abonnements au moment de la destruction du composant pour éviter
   * toute fuite de mémoire.
   */
  ngOnDestroy(): void {
    if (this.subscriptions.length > 0) {
      this.subscriptions.forEach(el => {
        el.unsubscribe();
      });
      this.subscriptions = []
    }
  }
}
