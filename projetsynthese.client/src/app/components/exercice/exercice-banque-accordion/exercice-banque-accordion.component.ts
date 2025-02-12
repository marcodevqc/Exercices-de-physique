import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Exercice } from '../../../models/exercice';
import * as bootstrap from 'bootstrap';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-exercice-banque-accordion',
  templateUrl: './exercice-banque-accordion.component.html',
  styleUrl: './exercice-banque-accordion.component.css'
})
export class ExerciceBanqueAccordionComponent implements OnInit, OnChanges, OnDestroy {
  @Input() exercice: Exercice | undefined;
  @Input() groupeCoursId: number | undefined;
  @Input() activiteId: number | undefined;
  @Input() numero!: number;

  isOpen = 0;  // Variable pour contrôler l'état de l'accordéon (ouvert/fermé)
  apercuExercice?: Exercice;
  dictVariables: Record<string, string> = {};
  //pour le modal apercu
  isModalOpen = false;
  modalInstance: bootstrap.Modal | null = null;
  private subscriptions: Subscription = new Subscription();

  constructor(
    private katexVariableRenderService: KatexVariableRenderService,
    private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
    const modalElement = document.getElementById(`ApercuExerciceModal-${this.exercice?.id}`);
    if (modalElement) {
      this.modalInstance = new bootstrap.Modal(modalElement);
    }
    this.subscriptions.add(
      this.katexVariableRenderService.constantes$.subscribe({
        next: (constantes) => {
          console.log('Constants loaded:', constantes);
          this.updateSanitizedEnonce();
        },
        error: (error) => {
          console.error('Error loading constants in ngOnInit:', error);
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
  }

  /**
 * pour ouvrir le modal d'apercu
 */
  openModal(): void {
    this.isModalOpen = true;
    setTimeout(() => {
      const modalElement = document.getElementById(`ApercuExerciceModal-${this.exercice?.id}`);
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }, 1);
  }

  ngOnDestroy(): void {
    // Unsubscribe
    this.subscriptions.unsubscribe();
  }
}
