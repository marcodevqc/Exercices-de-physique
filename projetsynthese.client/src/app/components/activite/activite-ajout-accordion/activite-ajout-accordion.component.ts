import { Component, Input, ChangeDetectionStrategy, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Activite } from '../../../models/activite';
import { ActivatedRoute } from '@angular/router';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Exercice } from '../../../models/exercice';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-activite-ajout-accordion',
  templateUrl: './activite-ajout-accordion.component.html',
  styleUrls: ['./activite-ajout-accordion.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActiviteAjoutAccordionComponent implements OnInit, OnDestroy {
  isOpen = 0;  // Variable pour contrôler l'état de l'accordéon (ouvert/fermé)
  @Input() activite: Activite | undefined;  // Propriété d'entrée pour recevoir l'activité depuis le composant parent
  @Input() sn: number | undefined; // Variable pour stocker le niveau de SN 1,
  @Input() numero!: number;
  groupeId: string | null = null;  // Déclare une propriété pour stocker l'ID du groupe extrait de l'URL
  showAjouterButton = false;  // Nouvelle propriété pour contrôler la visibilité du bouton "Ajouter Activité
  exercices: Exercice[] = [] // liste pour les exercices lie
  getExerciceSub: Subscription | undefined
  private routeSub: Subscription | undefined;
  private routeUrlSub: Subscription | undefined;
  echeanceActivite: string | null = null;
  publicationActivite: string | null = null;

  constructor(private route: ActivatedRoute, private exerciceService: ExerciceService, private changeDetectorRef: ChangeDetectorRef) { }

  /**
   * Méthode appelée lors de l'initialisation du composant.
   * Elle récupère l'ID du groupe depuis l'URL et vérifie si l'URL contient 'ajouter'.
   */
  ngOnInit(): void {
    // Récupère l'ID du groupe depuis l'URL en utilisant snapshot
    this.routeSub = this.route.paramMap.subscribe(params => {
      const id = params.get("id");

      if (id) {
        this.groupeId = id;
      }
    })

    // Vérifie si l'URL contient le segment 'ajouter' et met à jour le flag 'showAjouterButton'
    this.routeUrlSub = this.route.url.subscribe(urlSegments => {
      const segment = urlSegments.some(segment => segment.path === 'ajouter');

      if (segment) {
        this.showAjouterButton = segment
      }

    });

    if (this.activite?.dateEcheance) {
      this.echeanceActivite = new Date(this.activite.dateEcheance || '').toISOString().slice(0, 10)
    }
    if (this.activite?.datePublication) {
      this.publicationActivite = new Date(this.activite.datePublication || '').toISOString().slice(0, 10)
    }

    // Récuperer les exercice avec le id de l'activite
    this.getExerciceSub = this.exerciceService.getExercices().subscribe(
      (data: Exercice[]) => {
        this.exercices = data.filter((exercice) => exercice.activiteId === this.activite?.id);
      },
      (error) => {
        console.log('Erreur: la recherche des exercices a echoue', error)
      }
    )
  }

  /**
   * Méthode pour le désabonnements des observables
   */
  ngOnDestroy(): void {
    if (this.getExerciceSub) {
      this.getExerciceSub.unsubscribe()
    }

    if (this.routeSub) {
      this.routeSub.unsubscribe()
    }

    if (this.routeUrlSub) {
      this.routeUrlSub.unsubscribe()
    }
  }

  /**
   * Fonction pour changer l'état de l'accordéon lorsqu'elle est ouverte ou fermé
   */
  ouvrirAccordeon(id?: number): void {
    if (this.isOpen === id!) {
      this.isOpen = 0; // Reset to 0 when already open
    } else {
      this.isOpen = id!; // Set to id when closing or opening another
    }
    this.changeDetectorRef.detectChanges();
  }
}
