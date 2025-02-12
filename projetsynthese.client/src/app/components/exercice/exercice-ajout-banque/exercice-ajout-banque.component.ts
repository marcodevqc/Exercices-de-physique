import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Activite } from '../../../models/activite';
import { GroupeCours } from '../../../models/groupe-cours';
import { ActiviteService } from '../../../services/activite/activite.service';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { ActivatedRoute } from '@angular/router';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Exercice } from '../../../models/exercice';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-exercice-ajout-banque',
  templateUrl: './exercice-ajout-banque.component.html',
  styleUrl: './exercice-ajout-banque.component.css'
})
export class ExerciceAjoutBanqueComponent implements OnInit, OnDestroy {
  groupeCours: GroupeCours | null = null;
  activite: Activite | null = null;
  liste_exercices: Exercice[] = [];
  liste_exerciceOriginal: Exercice[] = [];
  searchText = '';

  private subscriptions: Subscription[] = [];

  constructor(private groupeCoursService: GroupeCoursService, private activiteService: ActiviteService, private exerciceService: ExerciceService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    // Initialiser le tooltip
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });

    const routeSub = this.route.paramMap.subscribe(params => {
      const groupeId = params.get('groupeId')
      const activiteId = params.get('activiteId')
      if (groupeId && activiteId) {
        this.setActivite(Number(activiteId));
        this.setGroupeCours(Number(groupeId));
        this.setExercicesPubliques();
      }
    });

    this.subscriptions.push(routeSub);
  }

  setGroupeCours(id: number): void {
    const groupeSub = this.groupeCoursService.getGroupeCoursById(id).subscribe(
      (data: GroupeCours) => {
        this.groupeCours = data
      },
      (error) => {
        console.log("Erreur chargement des données du groupecours.", error)
      }
    );

    this.subscriptions.push(groupeSub);
  }

  setActivite(id: number): void {
    const activiteSub = this.activiteService.getActiviteById(id).subscribe(
      (data: Activite) => {
        this.activite = data
      },
      (error) => {
        console.log("Erreur chargement des données de l'activite.", error)
      }
    );

    this.subscriptions.push(activiteSub);
  }

  setExercicesPubliques(): void {
    const exercicesPubSub = this.exerciceService.getAllExercicesPubliques(true).subscribe(
      (data: Exercice[]) => {
        this.liste_exercices = data;
      },
      (error) => {
        console.log("Erreur chargements des exercices publiques.", error)
      }
    );

    this.subscriptions.push(exercicesPubSub);
  }

  /**
   * Méthode pour filtrer la liste des exercices
   * @param filtre
   */
  filtrerListe(filtre: string): void {
    // faire une copie de la liste par defaut
    if (this.liste_exerciceOriginal.length <= 0) {
      this.liste_exerciceOriginal = [...this.liste_exercices]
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
        this.liste_exercices.sort((a, b) => a.titre.localeCompare(b.titre));
        break
      case 'desc':
        this.liste_exercices.sort((a, b) => b.titre.localeCompare(a.titre));
        break
      default:
          break
    }
  }

  /**
   * Méthode pour filtrer la liste par défaut avec les numéro des exercices
   */
  filtrerParDefaut(): void {
    this.liste_exercices = [...this.liste_exerciceOriginal];
  }

  /**
   * Méthode pour le désabonnement des observables
   */
  ngOnDestroy() {
    if (this.subscriptions.length > 0) {
      this.subscriptions.forEach(obsv => {
        obsv.unsubscribe();
      })

      // vider la liste des observables
      this.subscriptions.splice(0, this.subscriptions.length)
    }
  }
}
