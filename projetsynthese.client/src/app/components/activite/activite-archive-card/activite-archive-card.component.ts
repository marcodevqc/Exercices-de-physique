import { ChangeDetectorRef, EventEmitter, Component, Input, OnDestroy, OnInit, Output, SimpleChanges, OnChanges } from '@angular/core';
import { Activite } from '../../../models/activite';
import { Exercice } from '../../../models/exercice';
import { Subscription } from 'rxjs';
import { ActiviteService } from '../../../services/activite/activite.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Variable } from '../../../models/variable';
import { AuthService } from '../../../services/auth/auth.service';
import { ToastService } from '../../../services/toast/toast.service';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';


/**
 * Composant pour afficher une carte d'activité ou d'exercice archivée.
 */
@Component({
  selector: 'app-activite-archive-card',
  templateUrl: './activite-archive-card.component.html',
  styleUrls: ['./activite-archive-card.component.css']
})
export class ActiviteArchiveCardComponent implements OnInit, OnDestroy, OnChanges {
  @Input() numero!: number;
  @Input() activite!: Activite;  // Activité passée en entrée
  @Input() exercice!: Exercice;    // Exercice passé en entrée
  @Input() breadcrumb: string | null = null;
  @Output() supprimerSuccess = new EventEmitter<any>();
  @Output() supprimerExerciceSuccess = new EventEmitter<any>();

  // Souscriptions pour gérer les flux de données
  private activiteSub: Subscription | undefined;
  private activiteSupprimerSub: Subscription | undefined;
  private exerciceSupprimerSub: Subscription | undefined;
  private exerciceModifierSub: Subscription | undefined;
  private groupeCoursIdSub: Subscription | undefined;
  private exerciceSub: Subscription | undefined;
  private fermerActiviteSub: Subscription | undefined;
  private subscriptions: Subscription = new Subscription();

  selectedExercice: Exercice | undefined; // Exercice sélectionné pour les actions
  showFermerActivite = false;
  isModalOpen = false; // État d'ouverture du modal
  isModalExerciceOpen = false
  groupeId: number | null = null;
  activiteId: number | undefined;
  echeanceActivite: string | null = null;
  echeanceHeureActivite: string | null = null;
  publicationActivite: string | null = null;
  publicationHeureActivite: string | null = null;
  publicationPasse = false;
  echeanceFuture = false;
  variables: Variable[] = []; //liste de constantes (variables)
  dictVariables: Record<string, string> = {};

  errors: string[] = []; // Variable pour stocker les erreurs (serveur)

  utilisateurId: string | undefined; // id du user
  estProprietaire = false; // boolean pour voir si il est l'utilisateur
  constructor(
    private katexVariableRenderService: KatexVariableRenderService,
    private cdr: ChangeDetectorRef,
    private activiteService: ActiviteService, // Service pour gérer les activités
    private exerciceService: ExerciceService,   // Service pour gérer les exercices
    private router: Router,                      // Service de routage
    private route: ActivatedRoute,
    private modalService: NgbModal,            // Service de gestion des modals
    private toastService: ToastService, // Service pour les toasts
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // Check if the current URL contains "groupecours"
    this.showFermerActivite = this.router.url.includes('groupecours');

    // Get le ID du groupecours dans le url
    this.groupeCoursIdSub = this.route.paramMap.subscribe(params => {
      const paramId = params.get("id");

      if (paramId) {
        this.groupeId = Number(paramId);
      }
    })

    // avoir les information du proprio
    this.verifierProprietaire();

    // Format la date d'échéance de l'activité
    if (this.activite?.dateEcheance) {
      const echeance = new Date(this.activite.dateEcheance || '');
      const gmtMinus5Echeance = new Date(echeance.getTime() - (5 * 60 * 60 * 1000)); // Adjust to GMT-5
      this.echeanceActivite = gmtMinus5Echeance.toISOString().slice(0, 10); // Extract date in YYYY-MM-DD
      this.echeanceHeureActivite = gmtMinus5Echeance.toISOString().slice(11, 19); // Extract time in HH:mm:ss

      // Vérifier si la date d'échéance est dans le future
      const currentDate = new Date();
      if (gmtMinus5Echeance > currentDate) {
        this.echeanceFuture = true;
      }
    } else {
      this.echeanceFuture = true;
    }

    if (this.activite?.datePublication) {
      const publication = new Date(this.activite.datePublication || '');
      const gmtMinus5Publication = new Date(publication.getTime() - (5 * 60 * 60 * 1000)); // Adjust to GMT-5
      this.publicationActivite = gmtMinus5Publication.toISOString().slice(0, 10); // Extract date in YYYY-MM-DD
      this.publicationHeureActivite = gmtMinus5Publication.toISOString().slice(11, 19); // Extract time in HH:mm:ss

      // Vérifier si la date de publication est dans le passé
      const currentDate = new Date();
      if (gmtMinus5Publication < currentDate) {
        this.publicationPasse = true;
      }
    } else {
      this.publicationPasse = true;
    }

    // avoir l'identifiant de l'activite si c'est pour un exercice
    if (this.exercice) {
      this.activiteId = this.groupeId || 0;
    }
    this.subscriptions.add(
      this.katexVariableRenderService.constantes$.subscribe({
        next: (constantes) => {
          console.log('Constants loaded for ngOnChanges:', constantes);
          this.updateSanitizedEnonce();
        },
        error: (error) => {
          console.error('Error loading constants in ngOnChanges:', error);
        }
      })
    );  
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['exercice'] && changes['exercice'].currentValue) {
      this.subscriptions.add(
        this.katexVariableRenderService.constantes$.subscribe({
          next: (constantes) => {
            console.log('Constants loaded for ngOnChanges:', constantes);
            this.updateSanitizedEnonce();
          },
          error: (error) => {
            console.error('Error loading constants in ngOnChanges:', error);
          }
        })
      );
    }
  }

  /**
  * Récupère un énoncé sécurisé avec les variables remplacées et KaTeX rendu.
  */
  updateSanitizedEnonce(): void {
    if (!this.exercice) return;
    this.dictVariables = this.katexVariableRenderService.extractVariablesFromVariableList(this.exercice.variables || []);
    const enonceAffichage = this.katexVariableRenderService.render(this.exercice.enonce || '', this.dictVariables);
    if (this.exercice) {
      this.exercice.enonceAffichage = enonceAffichage;
    } else {
      console.warn('apercuExercice is undefined. Cannot set enconceAffichage.');
    }
    this.exercice.questions?.forEach((question) => {
      const renderedEnonce = this.katexVariableRenderService.render(question.enonce || '', this.dictVariables);
      question.enonceAffichage = renderedEnonce;
    });

  }

  /**
   * Fetch les informations du proprio
   */
  private async verifierProprietaire() {
    this.authService.getUserInfo().subscribe({
      next: (userInfo) => {
        this.utilisateurId = userInfo.id;
        if (this.activite) {
          this.estProprietaire = this.activite.auteur?.utilisateurId === this.utilisateurId;

        } else if (this.exercice) {
          this.estProprietaire = this.exercice.auteur?.utilisateurId === this.utilisateurId;
        }
      },
      error: () => this.toastService.show("Erreur lors de la vérification du propriétaire", 'error')
    });
  }


  /**
   * Supprime l'activité archivée.
   * @param item L'élément à supprimer.
   */
  deleteActiviteArchive(item: any): void {
    if (this.activite) {
      this.activiteService.supprimerActivite(Number(item.id)).subscribe({
        next: () => {
          this.toastService.show('Activité supprimée avec succès !', 'success'); // Toast de confirmation
          this.supprimerSuccess.emit(item.id) // Déclencher un évènement pour garder la liste d'activité à jour
        },
        error: () => this.toastService.show("Erreur lors de la suppression de l'activité", 'error')

      });
    }
  }

  loadActivite(): void {
    this.activiteSub = this.activiteService.getActiviteById(this.activite.id).subscribe({
      next: (activite) => {
        this.activite = activite;
      },
      error: () => this.toastService.show("Erreur lors de la récupération de l'activité", 'error')
    });
  }

  loadExercice(): void {
    this.exerciceSub = this.exerciceService.getExercice(this.exercice.id).subscribe({
      next: (exercice) => {
        this.exercice = exercice;
      },
      error: () => this.toastService.show("Erreur lors de la récupération de l'exercice", 'error')
    });
  }

  /**
   * Supprime l'exercice sélectionné.
   */
  deleteExercice(): void {
    if (this.selectedExercice) {
      this.exerciceSupprimerSub = this.exerciceService.supprimerExercice(this.selectedExercice.id).subscribe({
        next: () => {
          this.modalService.dismissAll(); // Ferme le modal après suppression
          this.toastService.show("L'exercice a été supprimé avec succès !", 'success');// message toast
          this.supprimerExerciceSuccess.emit(this.activiteId);
          this.cdr.detectChanges();
        },
        error: () => this.toastService.show("Erreur lors de la suppression de l'exercice", 'error'),
        complete: () => {
          this.exerciceSupprimerSub?.unsubscribe(); // Désabonne la souscription
        }
      });
    }
  }

  /**
   * Change la disponibilité de la démarche pour l'exercice sélectionné.
   */
  switchDemarche(): void {
    if (this.selectedExercice && !this.isModalOpen) {
      this.isModalOpen = true; // Indicate that the modal is open
      const newDemarcheValue = !this.selectedExercice.demarcheDisponible; // Toggle availability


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
   * Ouvre un modal pour l'exercice sélectionné.
   * @param exercice L'exercice à afficher dans le modal.
   * @param modalContent Le contenu du modal à afficher.
   */
  openModal(exercice: Exercice, modalContent: any): void {
    this.selectedExercice = exercice; 
    this.modalService.open(modalContent, { ariaLabelledBy: 'modal-basic-title' });
  }

  openFermerModal(content: any, activite: any): void {
    const modalRef = this.modalService.open(content);
    modalRef.componentInstance.activite = activite;
  }

  openModalExercice(exercice: any) {
    this.selectedExercice = exercice;
    this.isModalExerciceOpen = true;
  }

  closeModalExercice() {
    this.isModalExerciceOpen = false;
  }

  /**
   * Récupère une activité archivée (fonctionnalité à définir).
   * @param item L'élément à récupérer.
   */
  recupererActiviteArchive(item: any): void {
    console.log("Récupération de l'activité archivée: " + item);
  }

  fermerActivite(activite: Activite, modal: any): void {
    const now = new Date();
    const gmtMinus5 = new Date(now.getTime() - (5 * 60 * 60 * 1000)); // Adjust to GMT-5
    activite.dateEcheance = gmtMinus5;

    const currentUrl = this.router.url;

    // Enregister la nouvelle date d'échéance
    this.fermerActiviteSub = this.activiteService.modifierActivite(activite?.id, activite).subscribe({
      next: () => {
        modal.close();
        this.errors = [];

        this.toastService.show('Activité fermée avec succès !', 'success'); // Toast de confirmation
        
        this.router.navigateByUrl('/enseignant', { skipLocationChange: true }).then(() => {
          this.router.navigateByUrl(currentUrl); // Faire un reload de la page pour voir le changement
        });
        
      },
      error: (err) => {
        if (err.status === 400 && err.error?.errors) {
          this.errors = err.error.errors; // Afficher les erreurs
          console.log("Erreurs", this.errors)
        } else {
          this.errors = ["Une erreur s'est produite, veuillez réessayer plus tard"];
        }
      },
      complete: () => {
        this.fermerActiviteSub?.unsubscribe(); // Désabonne la souscription
      }
    });
  }

  /**
   * Nettoie les souscriptions lors de la destruction du composant.
   */
  ngOnDestroy(): void {
    this.activiteSub?.unsubscribe(); // Désabonne de la souscription d'activité
    this.activiteSupprimerSub?.unsubscribe(); // Désabonne de la souscription de suppression d'activité
    this.exerciceSupprimerSub?.unsubscribe(); // Désabonne de la souscription de suppression d'exercice
    this.exerciceModifierSub?.unsubscribe(); // Désabonne de la souscription de modification d'exercice
    this.fermerActiviteSub?.unsubscribe(); // Désabonne de la souscription de fermeture d'activité
    this.subscriptions.unsubscribe();
  }


  getDynamicRoute(baseRoute: string, id: number, groupeId: number | undefined): string {
    // Récupère la partie actuelle de l'URL
    const currentPath = this.router.url.includes('admin') ? 'admin' : 'enseignant';
    // Construit dynamiquement la route
    return `/${currentPath}/groupecours/${groupeId}/${baseRoute}/${id}/exercices`;
  }
  
  getAlphabeticIndex(index: number): string {
    return String.fromCharCode(97 + index) + ')'; // 'a' = 97 in ASCII
  }

}
