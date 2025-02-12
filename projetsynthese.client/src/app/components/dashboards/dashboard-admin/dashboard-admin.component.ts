import { Router } from '@angular/router'
import { Subscription } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { AdminService } from '../../../services/admin/admin.service';
import { AdminStatistics } from '../../../models/admin-statistics';

@Component({
  selector: 'app-dashboard-admin',
  templateUrl: './dashboard-admin.component.html',
  styleUrl: './dashboard-admin.component.css'
})

export class DashboardAdminComponent implements OnDestroy, OnInit {
  subscription: Subscription = new Subscription();
  adminStatistics: AdminStatistics = {
    groupesCours: {
      actifs: 0,
      archives: 0,
      total: 0
    },
    enseignants: {
      total: 0
    },
    etudiants: {
      total: 0
    },
    administrateurs: {
      total: 0
    }
  }
  constructor(
    private router: Router,
    private adminService: AdminService,
  ) { }


  /**
   * Gestionnaire de l'évènement click pour la carte de groupes
   */
  onClickCarteGroupes() {
    this.router.navigate(['admin/groupecours']);
  }

  /**
   * Gestionnaire de l'évènement click pour la carte de enseignants
   */
  onClickCarteEnseignants() {
    this.router.navigate(['admin/enseignants']);
  }

  /**
   * Gestionnaire de l'évènement click pour la carte de Étudiants
   */
  onClickCarteEtudiants() {
    this.router.navigate(['admin/etudiants']);
  }

  /**
 * Gestionnaire de l'évènement click pour la carte de Étudiants
 */
  onClickCarteRoles() {
    this.router.navigate(['admin/gestionroles']);
  }

  /**
   * Méthode d'angular qui est appelé lors de la destruction du component.
   * Dans cette méthode je m'assure de me desabonner des subscriptions
   */
  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   * Méthode d'angular qui est appelé lors de la création du component.
   * Dans cette méthode je m'assure de faire une requete a l'API qui s'occupe d'avoir
   * les statistiques a afficher.
   */
  ngOnInit() {
    this.avoirStatsAdmin();
  }

  /**
   * Méthode qui s'occupe de faire une requet a l'API pour avoir les statas
   * a afficher pour l'admin. 
   */
  avoirStatsAdmin() {
    this.subscription = this.adminService.getStatistics().subscribe(
      (data) => {
        this.adminStatistics = data
      },
      (error) => {
        console.error("Erreur lors de la récuperation des données pour l'admin: ", error)
      }
    );
  }

}
