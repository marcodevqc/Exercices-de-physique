import { Component, OnDestroy, Input, SimpleChanges, OnInit } from '@angular/core';
import { QuestionChoix } from '../../../models/question/question-choix';
import { ShowEtudiantQuestionBaseComponent } from '../show-etudiant-question-base/show-etudiant-question-base.component';
import { ReponseChoix } from '../../../models/reponse/reponse-choix';
import { Subscription } from 'rxjs';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { StatusService } from '../../../services/status/status.service';
import { Indice } from '../../../models/indice';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';
import { SafeHtml } from '@angular/platform-browser';


@Component({
  selector: 'app-show-etudiant-question-choix',
  templateUrl: './show-etudiant-question-choix.component.html',
  styleUrl: './show-etudiant-question-choix.component.css'
})
export class ShowEtudiantQuestionChoixComponent extends ShowEtudiantQuestionBaseComponent implements OnDestroy, OnInit {
  @Input() exerciceInstance: ExerciceInstance | undefined;
  @Input() apercu_exercice: boolean | null = null;
  @Input() dictVariables: Record<string, string> = {};

  valeurSelectionner = '';
  isSubmitting = false;
  abonnementRepondre: Subscription | null = null;
  isBoutonRepondreVisible = true;
  private questioninstSub: Subscription | undefined;
  reponseOrdre: ReponseChoix[] = [];
  questionChoix: QuestionChoix | undefined;

  isModalVisible: boolean = false;
  clickCount: number = 0;
  showHint: boolean = false;
  hint: Indice | undefined;
  filteredIndices: Indice[] = [];
  renderedReponses: SafeHtml[] = [];


  constructor(
    private katexVariableRenderService: KatexVariableRenderService,
    private exerciceInstanceService: ExerciceInstanceService,
    private statusService: StatusService) {
     super()
  }

  ngOnInit() {
    // Stocke la question typé
    this.questionChoix = this.question as QuestionChoix;

    // Stocke les reponses en ordre
    this.reponseOrdre = (this.questionChoix.reponses as ReponseChoix[])
      .sort((a, b) => (a.position || 0) - (b.position || 0));

    this.renderReponses();
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['exerciceInstance'] && this.exerciceInstance) {
      // Abonnement pour obtenir la reponse utilisateur
      this.questioninstSub = this.exerciceInstanceService.getReponsesUtilisateur(this.exerciceInstance.id, this.question.id).subscribe(
        (reponsesUtilisateur) => {
          if (reponsesUtilisateur.length > 0) {
            // Appeler la méthode pour appliquer les changements visuels si les réponses utilisateur existent
            this.appliquerChangementsAffichage(reponsesUtilisateur[0]);
          }
        },
        (error) => {
          console.warn('Erreur lors du chargement de la question instance', error);
        }
      );
    }
      // Check if dictVariables changes
  if (changes['dictVariables'] && changes['dictVariables'].currentValue) {
    console.log('dictVariables updated:', this.dictVariables);
    this.renderReponses();
    }
  }


  private renderReponses(): void {
    this.renderedReponses = [];
    this.renderedReponses = this.reponseOrdre.map((reponse) =>
      this.katexVariableRenderService.render(reponse.valeur, this.dictVariables)
    );
  }

  // Méthode dédiée pour appliquer les changements visuels
  appliquerChangementsAffichage(reponseUtilisateur: ReponseUtilisateur): void {
    this.getReponsesOrdre.forEach((reponse) => {
      const inputElement = document.getElementById(`reponse-${this.question.id}-${reponse.id}`) as HTMLInputElement;

      if (inputElement) {
        if (reponse.valeur == reponseUtilisateur.valeur) {
          const labelElement = document.getElementById(`label-reponse-${this.question.id}-${reponse.id}`);
          if (labelElement) {
            labelElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
            inputElement.checked = true;
          }
        }
      }
    });
  }


  ngOnDestroy(): void {
    this.abonnementRepondre?.unsubscribe();
    this.questioninstSub?.unsubscribe();
  }


  openHintModal(): void {
    this.isModalVisible = true;
  }

  closeModal(): void {
    this.isModalVisible = false;
  }



  async handleRepondre(): Promise<void> {
    try {
      // Vérifie si une réponse valide est fournie
      if (!this.valeurSelectionner) {
        console.warn('Aucune réponse sélectionnée ou saisie. La réponse ne sera pas soumise.');
        return; // Ne continue pas si aucune réponse n'est fournie
      }

      this.isSubmitting = true;

      this.clickCount++;

      // Vérifie si le nombre d'essais est atteint pour afficher les indices
      if (this.clickCount >= (this.hint?.essaies || 0)) {
        this.showHint = true;
        this.filterIndices(); // Met à jour les indices filtrés
      }

      // Envoi de la réponse
      await this.repondre();

    } catch (error) {
      console.error('Erreur durant l\'envoi de la réponse:', error);
    } finally {
      this.isSubmitting = false;
    }
  }

  /**
*  Filtre les indices dont le nombre d'essais est atteint
*/
  filterIndices(): void {
    if (this.questionChoix?.indices) {
      this.filteredIndices = this.questionChoix.indices.filter(indice => {
        return this.clickCount >= indice.essaies;
      });
    }
  }

  // Méthode pour ajouter un indice à la liste filtrée
  addIndiceToList(): void {
    if (this.hint && this.clickCount >= this.hint.essaies) {
      this.filteredIndices.push(this.hint); // Ajoute l'indice à la liste filtrée
    }
  }

  // Méthode pour envoyer les indices filtrés au modal
  openFilteredHintModal(): void {
    this.isModalVisible = true;
  }




  /**
   * Retourne la Question en type Question
   */
  get getQuestionChoix(): QuestionChoix {
    return this.question as QuestionChoix;
  }

  /**
   * Retourne les réponses en ordre de position
   */
  get getReponsesOrdre(): ReponseChoix[] {
    return (this.getQuestionChoix.reponses as ReponseChoix[])
      .sort((a, b) => (a.position || 0) - (b.position || 0));
  }

  /**
   * Event quand la valeur selectionner est changée
   * @param valeur nouvelle
   */
  onOptionSelected(valeur: string): void {
    this.valeurSelectionner = valeur
  }



  /**
   * Envoie les réponses
   */
  repondre(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.exerciceInstance === undefined) {
        reject('Instance d\'exercice non définie');
        return;
      }

      const reponseList = [this.valeurSelectionner];

      this.abonnementRepondre = this.exerciceInstanceService.repondreQuestion(this.exerciceInstance.id, this.question.id, reponseList).subscribe(
        (data) => {
          // Gère la réponse
          if (data !== undefined) {
            this.handleReponseUtilisateur(data)
          }

          // Fetch le nouveau status et met à jour le status dans le service
          if (this.activiteId) {
            this.statusService.getActiviteStatus(this.activiteId).subscribe(newStatus => {
              this.statusService.updateStatus(newStatus); // Émet le nouveau status
            });
          }

          // Resolve la promise en cas de succèss
          resolve();
        },
        (error) => {
          console.error('Error durant l\'envoie de la réponse', error);
          // Rejecte la promise en cas d'erreur
          reject(error);
        }
      );
    });
  }

  /**
   * Gère la réception des réponse de l'utilisateur
   * @param reponsesUtilisateur contient les réponses de l'utilisateur
   * TODO: possible faille de memoire sur la basse de données: toutes les réponses de l'étudiant sont enregistrés ce qui
   *        peux être exploité pour provoquer une attaque de type déni de service (DOS)
   */ 
  handleReponseUtilisateur(reponsesUtilisateur: ReponseUtilisateur[]): void {
    const reponseUtilisateur = reponsesUtilisateur?.at(0);

    if (reponseUtilisateur == undefined) {
      return;
    }

    this.getReponsesOrdre.forEach((reponse) => {

      // Change la couleur du label qui à la même valeur que l'entré utilisateur
      if (reponse.valeur === reponseUtilisateur.valeur) {

        // Accède à l'input et label de la réponse
        const labelElement = document.getElementById(`label-reponse-${this.question.id}-${reponse.id}`);

        // Indique si la réponse est bonne
        if (labelElement) {
          labelElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
        }
      }
    });
  }
}
