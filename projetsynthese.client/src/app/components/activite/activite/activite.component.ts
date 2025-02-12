import { Component, OnDestroy, OnInit, HostListener, AfterViewInit, Renderer2, ElementRef, ViewChildren, QueryList, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Activite } from '../../../models/activite';
import { Subscription } from 'rxjs';
import { Exercice } from '../../../models/exercice';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { StatusActivite, InstanceStatus } from '../../../models/status';
import { StatusService } from '../../../services/status/status.service';
import { Modal } from 'bootstrap';
import { ImageModalComponent } from '../../assets/image-modal/image-modal.component'
 
@Component({
  selector: 'app-activite',
  templateUrl: './activite.component.html',
  styleUrl: './activite.component.css',
  encapsulation: ViewEncapsulation.None,
})

export class ActiviteComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChildren('imagespop') imagespop!: QueryList<ElementRef>;

  activite: Activite | undefined;
  activiteId: number | undefined;
  exerciceSelectionner: Exercice | undefined;
  private subscription: Subscription[] = [];
  currentUrl!: string;
  exerciceInstanceSelectionner: ExerciceInstance | undefined;
  statusActivite: StatusActivite | undefined;
  selectedExercice: Exercice | null = null;
  InstanceStatus = InstanceStatus;
  nouvelleInstance = false;
  isDateEcheanceInPast: boolean = false;
  selectedImage: string = ''; // Stocke l'image à afficher dans le modal

  isResizing = false;

  // Garde la position de la souris
  lastDownX = 0;

  constructor(
    private route: ActivatedRoute,
    private activiteService: ActiviteService,
    private exerciceInstanceService: ExerciceInstanceService,
    private statusService: StatusService,
    private router: Router,
    private renderer: Renderer2,
    private el: ElementRef,
  ) { }

  //pour le modal 
  handleDelete(event: { id: number, action: string }) {
    if (event.action === 'activite') {
      this.activiteService.supprimerActivite(event.id).subscribe(() => {
        console.log(`Activité avec l'ID ${event.id} supprimée avec succès`);
        // Refresh your list or update the UI as needed
      });
    }
    // Handle other actions like 'exercice' or 'question' here if needed
  }

  supprimerActivite(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette activité?')) {
      this.activiteService.supprimerActivite(id).subscribe(
        () => {
          console.log(`Activité avec l'ID ${id} supprimée avec succès`);
          // Refresh the list or handle the UI accordingly
        },
        error => {
          console.error('Erreur lors de la suppression de l\'activité', error);
        }
      );
    }
  }

  initializeData(exerciceIdToSelect?: number): void {
    this.subscription.push(this.route.paramMap.subscribe((params: ParamMap) => {
      const activiteIdString = params.get('activiteId');
      this.activiteId = activiteIdString !== null ? Number(activiteIdString) : undefined;

      const exerciceIdString = params.get('exerciceId');
      const exerciceId = exerciceIdString !== null ? Number(exerciceIdString) : null;

      if (this.activiteId !== undefined) {
        this.subscription.push(this.activiteService.getActiviteById(this.activiteId).subscribe(
          (data: Activite) => {
            this.activite = data;
            this.exerciceSelectionner = undefined;
            // Vérifier si l'échéance est dans le passé
            this.isDateEcheanceInPast = this.isDateInPast(this.activite.dateEcheance);

            // Subscribe à updatedStatus
            this.subscription.push(this.statusService.status$.subscribe(
              updatedStatus => {
                this.statusActivite = updatedStatus;
              }));

            this.chargeStatusActivite();

            // Sélectionner un exercice selon les paramètres ou choisir le premier
            if (exerciceIdToSelect) {
              this.selectExercice(exerciceIdToSelect);
            } else if (exerciceId) {
              this.selectExercice(exerciceId);
            } else if (this.activite.exercices && this.activite.exercices.length > 0) {
              this.selectExercice(this.activite.exercices[0].id);
            } else {
              console.error('Aucune exercice trouvée pour cette activité');
            }
          },
          error => {
            console.error('Error loading activite details:', error);
          }
        )
        );
      } else {
        console.error('Invalid activite ID');
      }
    })
    );
    // Lire l'url pour vérifier son role : @Author Guillaume
    if (this.router.url.startsWith("/etudiant")) {
      this.currentUrl = 'etudiant';
    }
    else if (this.router.url.startsWith("/enseignant")) {
      this.currentUrl = 'enseignant';
    }
    else if (this.router.url.startsWith("/admin")) {
      this.currentUrl = 'admin'; // la vue admin est similaire a la vue enseignant
    }
  }

  ngOnInit(): void {
    this.initializeData();
  }

  ngAfterViewInit(): void {
    const observer = new MutationObserver(() => {
      const imagespop = this.el.nativeElement.querySelectorAll('.imagespop');
      console.log('Images found:', imagespop.length);

      imagespop.forEach((img: HTMLImageElement) => {
        this.renderer.addClass(img, 'clickable-image');
        this.renderer.addClass(img, 'img-thumbnail');
        this.renderer.listen(img, 'click', () => {
          this.openImageModal(img.src);
        });
      });
    });

    observer.observe(this.el.nativeElement, {
      childList: true,
      subtree: true,
    });
  }

  /**
   *  Methode pour trouvé un exercice par id
   */
  getExerciceById(exerciceId: number) {
    return this.activite?.exercices?.find(exercice => exercice.id === exerciceId);
  }

  selectExercice(exerciceid: number): void {
    if (this.activite?.exercices) {
      this.exerciceSelectionner = this.activite.exercices.find((ex: Exercice) => ex.id === exerciceid);

      if (this.exerciceSelectionner !== undefined) {
        // Fetch l'instance de l'exercice selectionner
        this.nouvelleInstance = false;
        this.subscription.push(this.exerciceInstanceService.getExerciceOrGenerate(this.exerciceSelectionner.id, this.nouvelleInstance).subscribe(
          (data: ExerciceInstance) => {
            this.exerciceInstanceSelectionner = data;
          },
          error => {
            console.error('Error loading activite details:', error);
          }
        )
        );
      }
    } else {
      console.error('L\'exercice est non définie');
    }
  }

  chargeStatusActivite() {
    // Vérifie que activite id n'est pas null
    if (this.activite && this.activite.id !== null) {
      this.subscription.push(
        this.statusService.getActiviteStatus(this.activite.id).subscribe(status => {
          this.statusActivite = status;
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.subscription.forEach(sub => sub.unsubscribe());
  }

  modifierActivite(id: number): void {
    this.router.navigate(['/activite/modifier', id]); // Navigue vers le formulaire de modification 
  }
 
  /**
   * Retourne le nombre de questions fini pour un exercice
   * @param exerciceId id de l'exercice
   */
  getQuestionsFiniExercice(exerciceId: number): number {
    const exerciceStatus = this.statusActivite?.exercicesStatus.find(status => status.exerciceId === exerciceId);
    return exerciceStatus?.nbQuestionReussi ?? 0;
  }

  creerNouvelleInstanceExercice(exercice: Exercice) {
    if (!exercice) return;

    this.nouvelleInstance = true;

    this.subscription.push(
      this.exerciceInstanceService.getExerciceOrGenerate(exercice.id, this.nouvelleInstance).subscribe(
        (data: ExerciceInstance) => {
          this.exerciceInstanceSelectionner = data;
          this.initializeData(this.exerciceInstanceSelectionner.exercice?.id);
        },
          
        (error) => {
          console.error('Erreur lors de la suppression de la création du nouvel exercice', error);
        }
      )
    );
  }

  openActionModal(exercice: Exercice): void {
    console.log("delete modal");
    this.selectedExercice = exercice;
    const deleteModalElement = document.getElementById('deleteExerciceModal');
    if (deleteModalElement) {
      const deleteModal = new Modal(deleteModalElement);
      deleteModal.show();
    }
  }

  closeModal(): void {
    const deleteModalElement = document.getElementById('deleteExerciceModal');
    if (deleteModalElement) {
      const deleteModal = Modal.getInstance(deleteModalElement);
      deleteModal?.hide();
    }
  }  

  openImageModal(imagePath: string): void {
    this.selectedImage = imagePath;

    const imageModalElement = document.getElementById('imageModal');
    if (imageModalElement) {
      const imageModal = new Modal(imageModalElement);
      imageModal.show();
    }
  }


  /**
  * Vérifie si la date est dans le passé en servant de la date et dw l'heure
  * @param dateToCheck La date à vérifier
  * @returns vrai si la date est dans le passé
  */
  private isDateInPast(dateToCheck: Date | undefined): boolean {
    if (!dateToCheck) {
      return false
    }

    const now = new Date()

    const [echeanceDay, echeanceTime] = this.splitDateAndTime(dateToCheck);
    const [currentDay, currentTime] = this.splitDateAndTime(now);

    // Comparer la date et l'heure
    return (echeanceDay < currentDay) || (echeanceDay === currentDay && echeanceTime <= currentTime);
  }

  /**
 * Extraire le jour et l'heure d'une date donnée.
 * @param date La date à traiter.
 * @returns Un tableau contenant le jour au format YYYY-MM-DD et l'heure au format HH:MM:SS.
 */
  splitDateAndTime(date: Date): [string, string] {

    const date1 = new Date(date)

    const day = date1.toISOString().split('T')[0]; // Extraire la partie YYYY-MM-DD
    const time = date1.toISOString().split('T')[1].split('.')[0]; // Extraire la partie HH:MM:SS
    return [day, time];

  }

  // Méthode appelée lors du mousedown sur le splitter
  onMouseDown(event: MouseEvent): void {
    this.isResizing = true;
    this.lastDownX = event.clientX;
    event.preventDefault();
  }

  // Écoute les mouvements de souris
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.isResizing) {
      return;
    }

    const sidebar = document.getElementById('separateur');

    if (sidebar) {
      const deltaX = event.clientX - this.lastDownX;
      const newSidebarWidth = sidebar.offsetWidth + deltaX;

      // Limite de taille minimale et maximale
      if (newSidebarWidth > 300 && newSidebarWidth < 1300) {
        sidebar.style.width = `${newSidebarWidth}px`;
      }

      this.lastDownX = event.clientX; // Met à jour la position de la souris
    }
  }

  // Événement quand la souris est relâchée
  @HostListener('document:mouseup', ['$event'])
  onMouseUp(event: MouseEvent): void {
    this.isResizing = false;
  }
}
