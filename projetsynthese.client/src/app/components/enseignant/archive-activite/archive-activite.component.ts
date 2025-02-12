import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { ActiviteService } from '../../../services/activite/activite.service';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Activite } from '../../../models/activite';
import { Exercice } from '../../../models/exercice';
import { ToastService } from '../../../services/toast/toast.service';
import { AuthService } from '../../../services/auth/auth.service';

@Component({
  selector: 'app-archive-activite',
  templateUrl: './archive-activite.component.html',
  styleUrls: ['./archive-activite.component.css']
})
export class ArchiveActiviteComponent implements OnInit, OnDestroy {
  activitesPubliques: Activite[] = [];
  exercicesPubliques: Exercice[] = [];

  private activitesPubliquesSub!: Subscription;
  private exercicesPubliquesSub!: Subscription;
  private userInfoSub!: Subscription;


  isLoadingActivitesPubliques = true;
  isLoadingExercicesPubliques = true;

  activeTab: 'activites' | 'exercices' = 'activites';

  userId: string | undefined;

  constructor(
    private activiteService: ActiviteService,
    private exerciceService: ExerciceService,
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  /**
   * Initialisation du composant lors de son chargement
   * Appelle les fonctions pour récupérer les données des activités et exercices publics
   * Méthode sans paramètres ni valeur de retour
   */
  ngOnInit(): void {
    this.userInfoSub = this.authService.getUserInfo().subscribe({
      next: userInfo => {
        this.userId = userInfo.id;
        if (this.userId) {
          this.getActivitesPubliques();
        } else {
          this.toastService.show('User ID not available', 'error');
          this.router.navigate(['/login']);
        }
      },
      error: error => {
        console.error('Error getting user info:', error);
        this.toastService.show('Error loading user information', 'error');
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
      }
    });
  }


  /**
   * Récupère toutes les activités publiques via le service ActiviteService
   * Met à jour le tableau 'activitesPubliques' et gère l'indicateur de chargement
   * Méthode sans paramètres, retourne void
   */
  getActivitesPubliques(): void {
    if (!this.userId) {
      this.toastService.show('User ID est pas disponible', 'error');
      return;
    }

    this.isLoadingActivitesPubliques = true;
    this.activitesPubliquesSub = this.activiteService.getAllActivitesPubliques(true)
      .pipe(
        map(data => Array.isArray(data) ? data : [data].filter(item => item != null))
      )
      .subscribe({
        next: (data: Activite[]) => {
          this.activitesPubliques = data;
          this.isLoadingActivitesPubliques = false;
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des activités publiques:', error);
          this.activitesPubliques = [];
          this.isLoadingActivitesPubliques = false;
          this.toastService.show('Error loading public activities', 'error');
        }
      });
  }

  /**
   * Récupère tous les exercices publics via le service ExerciceService
   * Met à jour le tableau 'exercicesPubliques' et gère l'indicateur de chargement
   * Méthode sans paramètres, retourne void
   
  getExercicesPubliques(): void {
    this.isLoadingExercicesPubliques = true;
    this.exercicesPubliquesSub = this.exerciceService.getAllExercicesPubliques(true).subscribe(
      (data: Exercice[]) => {
        this.exercicesPubliques = data;
        this.isLoadingExercicesPubliques = false;
      },
      (error) => {
        console.error('Erreur lors de la récupération des exercices publics:', error);
        this.exercicesPubliques = [];
        this.isLoadingExercicesPubliques = false;
      }
    );
  }
  */

  /**
   * Supprime une activité du tableau 'activitesPubliques' par son ID après suppression réussie
   * @param id - L'identifiant de l'activité à supprimer
   * Met à jour la liste des activités publiques en retirant l'activité spécifiée
   */
  onSupprimerActiviteSuccess(id: number): void {
    this.activitesPubliques = this.activitesPubliques.filter((activite) => activite.id !== id);
    this.toastService.show('Activité supprimée avec succès', 'success');
  }

  /**
   * Supprime un exercice du tableau 'exercicesPubliques' par son ID après suppression réussie
   * @param id - L'identifiant de l'exercice à supprimer
   * Met à jour la liste des exercices publics en retirant l'exercice spécifié
   */
  onSupprimerExerciceSuccess(id: number): void {
    this.exercicesPubliques = this.exercicesPubliques.filter((exercice) => exercice.id !== id);
    this.toastService.show('Exercice supprimé avec succès', 'success');
  }

  /**
   * Libère les abonnements actifs lors de la destruction du composant pour éviter les fuites de mémoire
   * Méthode sans paramètres ni valeur de retour
   */
  ngOnDestroy(): void {
    if (this.activitesPubliquesSub) this.activitesPubliquesSub.unsubscribe();
    if (this.exercicesPubliquesSub) this.exercicesPubliquesSub.unsubscribe();
  }

  /**
   * Redirige l'utilisateur vers la page de détails d'une activité spécifique
   * @param id - L'identifiant de l'activité
   * Effectue une navigation vers la route des détails de l'activité
   */
  goToActivite(id: number): void {
    this.router.navigate([`/activite/${id}`]);
  }

  /**
   * Redirige l'utilisateur vers la page de détails d'un exercice spécifique
   * @param id - L'identifiant de l'exercice
   * Effectue une navigation vers la route des détails de l'exercice
   */
  goToExercice(id: number): void {
    this.router.navigate([`/exercice/${id}`]);
  }
}
