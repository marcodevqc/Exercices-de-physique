import { Component, AfterViewInit, ViewChild, ElementRef, OnInit, OnDestroy } from '@angular/core';
import { Subscription, firstValueFrom } from 'rxjs';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { StatusService } from '../../../services/status/status.service';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
//import { GroupeCours } from '../../../models/groupe-cours';
import { InstanceStatus, NombreStats } from '../../../models/status';
import { GroupeCours } from '../../../models/groupe-cours';
import { SeriesDiagram } from '../../../models/seriesDiagram';
import { StatusActivite } from '../../../models/status'
import { Route, Router } from '@angular/router';
import { GroupeCoursStat } from '../../../models/groupe-cours-stat'




@Component({
  selector: 'app-dashboard-etudiant',
  templateUrl: './dashboard-etudiant.component.html',
  styleUrls: ['./dashboard-etudiant.component.css']
})
export class DashboardEtudiantComponent implements AfterViewInit, OnInit, OnDestroy {
  //Attributs
  subscription: Subscription = new Subscription();
  groupeCours: GroupeCours[] = [];
  groupeCoursStats: GroupeCoursStat[] = [];
  idEtudiant = 1;

  /**
   * Constructeur avec les dependances nécessaires
   * @param groupeCoursService Service de groupe cours pour faire des requets a l'API
   * @param statusService Service de statu  pour faire des requets a l'API
   * @param etudiantService Service d'étudiant  pour faire des requets a l'API
   * @param router Router pour rediriger vers les détails d'un groupe lors que cliqué
   */
  constructor(
    private groupeCoursService: GroupeCoursService,
    private statusService: StatusService,
    private etudiantService: EtudiantService,
    private router: Router) { }

  ngOnInit(): void {
    this.getGroupStatsForEtudiant();
  }

  /**
   * Méthode qui s'occupe de retourner un boleen pour l'affichage de message si toutes les stats sont a 0
   * (Pour pas afficher un diagramme vide qui est pas beau)
   * @param nbStats Objet qui contient chaque valeur pour les activitées commencées, non commencées et terminés.
   * @returns Si toutes les valeurs des stats sont a 0
   */
  valeursDefaut(nbStats: NombreStats): boolean {
    return nbStats.nonCommence === 0 && nbStats.enCours === 0 && nbStats.termine === 0;
  }

  /**
   * Méthode qui s'occupe de creer les données nécessaires pour l'affichage.
   * (Le nom et id d'un groupe ainsi que les stats totales faite par l'éléve en question)
   */
  async construireGroupeCoursStats(): Promise<void> {
    // eslint-disable-next-line prefer-const
    let groupeCourStat_: GroupeCoursStat[] = [];

    /*Création des stats avec données par défaut, et incrementation dependement de le statut de l'activité */
    for (const gr of this.groupeCours) {
      const stats: GroupeCoursStat = {
        id: gr.id,
        groupeNom: gr.nom,
        stats: {
          nonCommence: 0,
          termine: 0,
          enCours: 0
        }
      }
      if (gr.activities) {

        //Addition selon statut de chaque activité
        for (const activite of gr.activities) {
          const statsActivite = await this.avoirStatusActivite(activite.id) ?? {
            activiteId: 0,  
            activiteStatus: InstanceStatus.AFaire,
            nbQuestionReussi: 0, 
            nbQuestionTotal: 0,  
            exercicesStatus: [] 
          };;

          if (statsActivite.activiteStatus == "Reussi") {
            stats.stats.termine++;
          }

          if (statsActivite.activiteStatus == "EnCours") {
            stats.stats.enCours++;
          }

          if (statsActivite.activiteStatus == "AFaire") {
            stats.stats.nonCommence++;
          }

        }

        //Ajout des stats
        groupeCourStat_.push(stats);

      }
      else {

        //Si aucune activité, ajout d'un objet avec le nombre d'un groupe et les stats par defaut (0 partout)
        groupeCourStat_.push(stats)
      }

    }

    //Construction des donnes a afficher
    for (const gr of groupeCourStat_) {
      const grStat: GroupeCoursStat = {
        id: gr.id,
        groupeNom: gr.groupeNom,
        stats: gr.stats,
        seriesData: [
          {
            name: "Réussi",
            y: gr.stats.termine,
          },
          {
            name: "En cours",
            y: gr.stats.enCours,
          },
          {
            name: "À faire",
            y: gr.stats.nonCommence,
          },
        ]
      }
      this.groupeCoursStats.push(grStat);
    } 
  }

  /**
   * Méthode async qui s'occupe de retourner une promse qui represente le statut d'une activité
   * selon son ID
   * @param idActivite ID de l'activité a avoir le statut.
   * @returns Le statut de l'activité ou void en forme de promesse.
   */
  async avoirStatusActivite(idActivite: number): Promise<StatusActivite | void> {
    try {
      const data = await firstValueFrom(this.statusService.getActiviteStatus(idActivite));
      return data;
    } catch (error) {
      console.error("getActiviteStatus ERROR:", error);
      return undefined;
    }
  }

  /**
   * Méthode qui s'occupe de faire une requete a l'API pour avoir les groupes cours d'un étudiant
   * et ensuite ses données sont formatées pour l'affichage dans le HTML.
   * @param idEtudiant
   */
  private getGroupStatsForEtudiant(): void {
    this.subscription = this.groupeCoursService.getGroupesDeEtudiant().subscribe(
      (data) => {
        this.groupeCours = data;
        this.construireGroupeCoursStats();
      },
      (error) => {
        console.error("Erreur lors du fetch pour avoir les groupe cours d'un étuiant", error)
      }
    );
  }

  @ViewChild('scrollContent') scrollContent!: ElementRef;
  /**
   * Méthode qui s'occupe de gerer le wheel evenement. (Cela sera a modifier pour que cela soit plus facile a utiliser dans mobile)
   */
  ngAfterViewInit():void {
    this.scrollContent.nativeElement.addEventListener('wheel', (evt: WheelEvent) => {
      evt.preventDefault();
      this.scrollContent.nativeElement.scrollLeft += evt.deltaY;
    });
  }

  /**
   * Méthode qui s'occupe de se desubscrire des abonnements lors de la destruction du component.
   */
  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  activiteDetails(id: number) {
    this.router.navigate(['/etudiant/groupecours/afficher', id])
  }
}
