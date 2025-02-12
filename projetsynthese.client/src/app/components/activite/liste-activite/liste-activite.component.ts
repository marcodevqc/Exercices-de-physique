import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { Activite } from '../../../models/activite';
import { Exercice } from '../../../models/exercice';
import { ActiviteService } from '../../../services/activite/activite.service';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { Enseignant } from '../../../models/enseignant';
import { ToastService } from '../../../services/toast/toast.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import katex from 'katex';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-liste-activite',
  templateUrl: './liste-activite.component.html',
  styleUrls: ['./liste-activite.component.css']
})
export class ListeActiviteComponent {
  @Input() numero!: number;
  @Input() activite!: Activite;
  @Input() exercice!: Exercice;
  @Input() breadcrumb: string | null = null;
  @Output() supprimerActiviteSuccess = new EventEmitter<any>();
  @Output() supprimerExerciceSuccess = new EventEmitter<any>();
  @Output() rendrePubliqueSuccess = new EventEmitter<any>();
  @Output() rendrePriveeSuccess = new EventEmitter<any>();

  private activiteSub: Subscription | undefined;
  private activiteSupprimerSub: Subscription | undefined;
  private exerciceSupprimerSub: Subscription | undefined;
  private exerciceModifierSub: Subscription | undefined;
  private exerciceSub: Subscription | undefined;
  private enseignantSub: Subscription | undefined;
  private rendrePubliqueSub: Subscription | undefined;
  private rendrePriveeSub: Subscription | undefined;
  private cloneActiviteSub: Subscription | undefined;
  private subscriptions = new Subscription();


  showFermerActivite = false;
  isModalOpen = false;
  selectedExercice: Exercice | undefined;
  auteur: Enseignant | undefined;
  auteurName = "";
  dictVariables: Record<string, string> = {};

  currentLoggedUswerId = 1;
  isOwner = false;

  constructor(
    private cdr: ChangeDetectorRef,
    private activiteService: ActiviteService,
    private exerciceService: ExerciceService,
    private enseignantService: EnseignantService,
    private router: Router,
    private route: ActivatedRoute,
    private modalService: NgbModal,
    private toastService: ToastService,
    private sanitizer: DomSanitizer,
    private katexVariableRenderService: KatexVariableRenderService,
  ) { }

  /**
   * Initialisation du composant : vérifie le propriétaire, configure le toast, et affiche "Fermer l'activité" si nécessaire.
   */
  ngOnInit(): void {
    this.setAuthorDetails();
    this.showFermerActivite = this.router.url.includes('groupecours');
    this.initializeContent();
  }

  /**
   * Définit les détails de l'auteur (nom et ID) pour l'activité ou l'exercice en cours.
   * Utilise l'ID de l'auteur pour déterminer si l'utilisateur actuel est le propriétaire.
   */
  private setAuthorDetails(): void {
    const item = this.activite || this.exercice;

    if (item) {
      this.auteur = item.auteur;
      this.auteurName = `${item.auteur?.prenom} ${item.auteur?.nom}`;
      this.isOwner = item.auteur?.id === this.currentLoggedUswerId;
    }
  }

  /**
  * Pré-render l'énoncé de l'exercice et les questions avec les variables et constantes.
  */
  private initializeContent(): void {
    if (!this.exercice) return;

    // Subscribe to constantes$ and combine with variables
    this.subscriptions.add(
      this.katexVariableRenderService.constantes$.subscribe({
        next: (constantes) => {
          console.log('Constants loaded for initializeContent:', constantes);

          // Combine constantes with variables
          this.dictVariables = {
            ...constantes,
            ...this.katexVariableRenderService.extractVariablesFromVariableList(this.exercice!.variables || []),
          };

          // Pré-render l'énoncé de l'exercice
          this.exercice.enonceAffichage = this.katexVariableRenderService.render(
            this.exercice.enonce || '',
            this.dictVariables
          );

          // Pré-render l'énoncé des questions
          this.exercice.questions?.forEach((question) => {
            question.enonceAffichage = this.katexVariableRenderService.render(
              question.enonce || '',
              this.dictVariables
            );
          });
        },
        error: (error) => {
          console.error('Error loading constants for initializeContent:', error);
        },
      })
    );
  }


  /**
   * Archive l'activité spécifiée et ferme le modal associé.
   * @param activite L'activité à archiver.
   * @param modal Le modal à fermer.
   */
  archiverActivite(activite: Activite, modal: any): void {
    modal.close();
  }

  /**
   * Ouvre un modal avec le contenu spécifié et un modèle donné.
   * @param content Contenu de l'activité ou de l'exercice.
   * @param modalTemplate Le modèle de modal à afficher.
   */
  openModal(content: any, modalTemplate: any): void {
    const modalRef = this.modalService.open(modalTemplate);
    modalRef.componentInstance.activite = content;
  }

  /**
   * Récupère le nom de l'auteur d'un exercice en fonction de son ID et le stocke.
   * @param auteurId ID de l'auteur de l'exercice.
   */
  getExerciceAuteurName(auteurId: number): void {
    this.exerciceSub = this.enseignantService.getEnseignant(auteurId).subscribe(
      (data) => {
        this.auteurName = `${data.prenom} ${data.nom}`;
      },
      (error) => {
        console.error('Erreur pour avoir le nom de auteur', error);
        this.auteurName = 'Inconnu';
      }
    );
  }

  /**
   * Supprime une activité archivée via le service et affiche une notification.
   * @param item L'élément à supprimer.
   */
  deleteActiviteArchive(item: any): void {
    if (this.activite) {
      this.activiteService.supprimerActivite(Number(item.id)).subscribe({
        next: () => {
          this.supprimerActiviteSuccess.emit(item.id);
        },
        error: (error) => {
          console.error("Erreur lors de la suppression de l'activité", error);
        }
      });
    }
  }


  /**
   * Publie une activité via le service et affiche une notification.
   * @param id
   */
  rendrePublique(id: number): void {
    this.rendrePubliqueSub = this.activiteService.rendreActivitePublique(id).subscribe({
      next: () => {
        if (this.activite) {
          this.activite.isPublique = true;
        }
        this.rendrePubliqueSuccess.emit(id);
      },
      error: (error) => {
        console.error("Erreur lors de la publication de l'activité", error);
      }
    });
  }

  /**
 * Publie une activité via le service et affiche une notification.
 * @param id
 */
  rendrePrivee(id: number): void {
    this.rendrePriveeSub = this.activiteService.rendreActivitePrivee(id).subscribe({
      next: () => {
        if (this.activite) {
          this.activite.isPublique = false;
        }
        this.rendrePriveeSuccess.emit(id);
      },
      error: (error) => {
        console.error("Erreur lors de la publication de l'activité", error);
      }
    });
  }

  /**
   * Supprime un exercice archivé via le service.
   * @param item L'élément à supprimer.
   */
  deleteExerciceArchive(item: any): void {
    if (this.exercice) {
      this.exerciceService.supprimerExercice(Number(item.id)).subscribe({
        next: () => {
          this.supprimerExerciceSuccess.emit(item.id);
        },
        error: (error) => console.error("Erreur lors de la suppression de l'exercice", error)
      });
    }
  }

  /**
   * Supprime l'exercice sélectionné et ferme le modal associé.
   */
  deleteExercice(): void {
    if (this.selectedExercice) {
      this.exerciceSupprimerSub = this.exerciceService.supprimerExercice(this.selectedExercice.id).subscribe({
        next: () => {
          this.modalService.dismissAll();
          this.selectedExercice = undefined;
          this.cdr.detectChanges();
        },
        error: (error) => console.error("Erreur lors de la suppression de l'exercice", error),
        complete: () => {
          this.exerciceSupprimerSub?.unsubscribe();
        }
      });
    }
  }

  /**
   * Modifie la disponibilité de la démarche pour l'exercice sélectionné.
   */
  switchDemarche(): void {
    if (this.selectedExercice && !this.isModalOpen) {
      this.isModalOpen = true;
      const newDemarcheValue = !this.selectedExercice.demarcheDisponible;

      this.modalService.dismissAll();
      this.exerciceModifierSub = this.exerciceService.modifierExercice(this.selectedExercice.id, this.selectedExercice).subscribe({
        next: () => {
          console.log(newDemarcheValue ? "Démarche activée" : "Démarche désactivée");
          this.selectedExercice!.demarcheDisponible = newDemarcheValue;
          this.isModalOpen = false;
        },
        error: (error) => {
          console.error("Erreur lors du changement de disponibilité de la démarche", error);
          this.isModalOpen = false;
        },
        complete: () => {
          this.isModalOpen = false;
        }
      });
    }
  }

  /**
   * Clone une activité existante
   * @param activite - L'activité à cloner
   
  clonerActivite(activite: Activite): void {
    this.cloneActiviteSub = this.activiteService.cloneActivite(activite).subscribe({
      next: (activiteClonee) => {
        this.toastService.show('Activité clonée avec succès', 'success');

        this.router.navigate(['/enseignant/activite/modifier', activiteClonee.id], {
          queryParams: { modeForm: 'modifier' }
        });
      },
      error: (erreur) => {
        console.error('Erreur lors du clonage de l\'activité:', erreur);
        this.toastService.show('Erreur lors du clonage de l\'activité', 'error');
      }
    });
  }
  */

  /**
   * Nettoie les abonnements lorsque le composant est détruit.
   */
  ngOnDestroy(): void {
    this.activiteSub?.unsubscribe();
    this.activiteSupprimerSub?.unsubscribe();
    this.enseignantSub?.unsubscribe();
    this.exerciceModifierSub?.unsubscribe();
    this.exerciceSub?.unsubscribe();
    this.exerciceSupprimerSub?.unsubscribe();
    this.rendrePubliqueSub?.unsubscribe();
    this.cloneActiviteSub?.unsubscribe();
    this.subscriptions.unsubscribe();
  }

  /**
   * Génère une route dynamique en fonction de l'URL actuelle et de l'ID fourni.
   * @param baseRoute Route de base.
   * @param id Identifiant de l'activité ou de l'exercice.
   * @returns La route dynamique sous forme de chaîne de caractères.
   */
  getDynamicRoute(baseRoute: string, id: number): string {
    const currentPath = this.router.url.includes('admin') ? 'admin' : 'enseignant';
    return `/${currentPath}/groupecours/${baseRoute}/${id}/exercices`;
  }
}
