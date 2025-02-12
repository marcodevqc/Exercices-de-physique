import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { GroupeCours } from '../../../models/groupe-cours';
import { GroupeCoursStat } from '../../../models/groupe-cours-stat';
import { Router } from '@angular/router';
import { NombreStats } from '../../../models/status';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { StatusService } from '../../../services/status/status.service';
import { GroupeStats } from '../../../models/groupe-stats';

@Component({
  selector: 'app-dashboard-enseignant',
  templateUrl: './dashboard-enseignant.component.html',
  styleUrl: './dashboard-enseignant.component.css'
})
export class DashboardEnseignantComponent implements OnInit, OnDestroy {
  //Attributs
  subscription: Subscription = new Subscription();
  groupes: GroupeCours[] = [];
  groupesStats: GroupeStats[] = [];
  groupeCoursStats: GroupeCoursStat[] = [];

  constructor(
    private groupeCoursService: GroupeCoursService,
    private statusService: StatusService,
    private router: Router
  ) { }

  /**
   * Méthode qui s'execute lors de l'initialisation du component
   */
  ngOnInit(): void {
    this.avoirStats();
  }

  /**
   * Méthode qui s'occupe de se desubscrire des abonnements lors de la destruction du component.
   */
  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   * Méthode qui s'occupe de faire une requete a l'API pour avoir les statistiques des activitées par groupe
   */
  avoirStats() {
    this.subscription = this.statusService.getActivitesStatusEnseignant().subscribe(
      (data) => {
        this.groupesStats = data;
        this.construireDonneesAfficher();
      },
      (error) => {
        console.error("Erreur lors de demande des stats de l'enseignant: ", error)
      }
    );
  }

  /**
   * Méthode qui s'occupe de construire les donnéées qui seront affichés au client selon les données
   * récues de l'API.
   */
  construireDonneesAfficher() {
    for (const gc of this.groupesStats) {
      const stats: GroupeCoursStat = {
        id: gc.groupeId,
        groupeNom: gc.groupeNom,
        stats: {
          enCours: gc.stats.EnCours,
          nonCommence: gc.stats.AFaire,
          termine: gc.stats.Reussi
        },
        seriesData: [
          { name: "Réussi", y: gc.stats.Reussi },
          { name: "En cours", y: gc.stats.EnCours },
          { name: "À faire", y: gc.stats.AFaire }
        ]
      }
      this.groupeCoursStats.push(stats)
    }
  }

  /**
   * Méthode qui s'occupe de vérifier si les valeurs des statistiques sont tous a 0 pour qui si
   * c'est le cas, afficher un message a la place d'un diagramme dont tous les valeurs sont "null"
   * @param nbStats
   * @returns
   */
  valeursDefaut(nbStats: NombreStats): boolean {
    return nbStats.nonCommence === 0 && nbStats.enCours === 0 && nbStats.termine === 0;
  }

  /**
   * Méthode qui s'occupe d'afficher les détails d'un groupe lors que la carte du groupe
   * en question est cliqué.
   * @param id dhdsudh
   */
  activiteDetails(id: number) {
    this.router.navigate(['/enseignant/groupecours/afficher', id])
  }
}
