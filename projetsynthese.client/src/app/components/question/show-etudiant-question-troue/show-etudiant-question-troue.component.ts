import { Component, Input, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { QuestionTroue } from '../../../models/question/question-troue';
import { ShowEtudiantQuestionBaseComponent } from '../show-etudiant-question-base/show-etudiant-question-base.component';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { Subscription } from 'rxjs';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { StatusService } from '../../../services/status/status.service';
import { Indice } from '../../../models/indice';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-show-etudiant-question-troue',
  templateUrl: './show-etudiant-question-troue.component.html',
  styleUrl: './show-etudiant-question-troue.component.css'
})
export class ShowEtudiantQuestionTroueComponent extends ShowEtudiantQuestionBaseComponent implements OnDestroy, OnInit {
  @Input() exerciceInstance: ExerciceInstance | undefined;
  @Input() apercu_exercice: boolean | null = null;
  @Input() dictVariables: Record<string, string> = {};

  segmentsTexte: SafeHtml[] = [];
  safeHtmlTexte: SafeHtml = '';
  positionInput: number[] = [];
  reponses: string[] = [];
  isSubmitting = false;
  abonnementRepondre: Subscription | null = null;
  isBoutonRepondreVisible = true;
  private questioninstSub: Subscription | undefined;
  questionTroue: QuestionTroue | undefined;

  isModalVisible: boolean = false;
  clickCount: number = 0;
  showHint: boolean = false;
  hint: Indice | undefined;
  filteredIndices: Indice[] = [];

  constructor(
    private sanitizer: DomSanitizer,
    private exerciceInstanceService: ExerciceInstanceService,
    private katexVariableRenderService: KatexVariableRenderService,
    private statusService: StatusService) {
    super()
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['exerciceInstance'] && this.exerciceInstance) {      
      // Abonnement pour obtenir la question instance
      this.questioninstSub = this.exerciceInstanceService.getReponsesUtilisateur(this.exerciceInstance.id, this.question.id).subscribe(
        (reponsesUtilisateur) => {
          if (reponsesUtilisateur.length > 0) {
            // Appeler la méthode pour appliquer les changements visuels si les réponses utilisateur existent
            this.appliquerChangementsAffichage(reponsesUtilisateur);
          }
        },
        (error) => {
          console.warn('Erreur lors du chargement de la question instance', error);
        }
      );
    }
    // Check si dictVariables change
    if (changes['dictVariables'] && changes['dictVariables'].currentValue) {
      this.initialiseSegments();
    }
  }

  openHintModal(): void {
    this.isModalVisible = true;
  }

  closeModal(): void {
    this.isModalVisible = false;
  }


  /**
*  Filtre les indices dont le nombre d'essais est atteint
*/
  filterIndices(): void {
    if (this.questionTroue?.indices) {
      this.filteredIndices = this.questionTroue.indices.filter(indice => {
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


  // Méthode dédiée pour appliquer les changements visuels
  appliquerChangementsAffichage(reponsesUtilisateur: ReponseUtilisateur[]): void {

    this.positionInput.forEach((position) => {
      const inputElement = document.getElementById(`reponse-${this.question.id}-${position}`) as HTMLInputElement;

      const reponseUtilisateur = this.findReponseByPosition(reponsesUtilisateur, position);

      if (inputElement && reponseUtilisateur) {
       // this.isBoutonRepondreVisible = false;
        inputElement.value = reponseUtilisateur.valeur;
        //inputElement.disabled = true;
        inputElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
      }
    });
  }

  ngOnDestroy(): void {
    this.abonnementRepondre?.unsubscribe();
    this.questioninstSub?.unsubscribe();
  }

  /**
   * Retourne si l'entré est valide
   */
  get isEntreeValide(): boolean {
    // S'assure qu'aucune entrée n'est vide
    for (const reponse of this.reponses) {
      if (!reponse || reponse.trim() === "") {
        return false;
      }
    }
    return true;
  }

  ngOnInit() {
    // Stocke la question typé
    this.questionTroue = this.question as QuestionTroue;

    this.initialiseSegments();
  }

  private initialiseSegments() {
    if (!this.questionTroue?.reponseTexte) {
      return;
    }

    const strippedTexte = this.questionTroue.reponseTexte.replace(/<\/?p[^>]*>/g, '');

    // Render the full text with KaTeX and variables
    const renderedSafeHtml = this.katexVariableRenderService.render(
      strippedTexte,
      this.dictVariables
    );

    // Convert SafeHtml to string
    const renderedTexte = this.safeHtmlToString(renderedSafeHtml);

    // Regex to identify placeholders like {1}, {2}, etc.
    const regex = /\{\d+\}/g;

    // Split the rendered text into segments
    const rawSegments = renderedTexte.split(regex);

    // Extract placeholders (e.g., {1}) and map them to their numeric IDs
    this.positionInput = (renderedTexte.match(regex) || []).map(id =>
      parseInt(id.replace(/\{|\}/g, ''), 10)
    );
    
    // Initialize the response array for inputs
    this.reponses = new Array(this.positionInput.length).fill('');

    // Convert each segment into SafeHtml for safe rendering
    this.segmentsTexte = rawSegments.map(segment =>
      this.sanitizer.bypassSecurityTrustHtml(segment)
    );
  }

  /**
   * Utility function to safely convert SafeHtml to a string.
   * @param safeHtml - The SafeHtml object to convert.
   * @returns A plain string representation of the SafeHtml.
   */
  private safeHtmlToString(safeHtml: SafeHtml): string {
    if (typeof safeHtml === 'string') {
      return safeHtml;
    }
    return (safeHtml as any)?.changingThisBreaksApplicationSecurity || '';
  }

  async handleRepondre(): Promise<void> {
    try {
      this.isSubmitting = true;

      this.clickCount++;

      // Vérifie si le nombre d'essais est atteint
      if (this.clickCount >= (this.hint?.essaies || 0)) {
        this.showHint = true;
        this.filterIndices();
      }

      // Envoit la réponse
      await this.repondre();

    } catch (error) {
      console.error('Error durant l\'envoie de la réponse:', error);
    } finally {
      this.isSubmitting = false;
    }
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

      this.abonnementRepondre = this.exerciceInstanceService.repondreQuestion(this.exerciceInstance.id, this.question.id, this.reponses).subscribe(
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
   */
  handleReponseUtilisateur(reponsesUtilisateur: ReponseUtilisateur[]): void {
    //this.isBoutonRepondreVisible = false;

    this.positionInput.forEach((position) => {
      // Accède à chaque input dans le texte troué
      const inputElement = document.getElementById(`reponse-${this.question.id}-${position}`) as HTMLInputElement;

      const reponseUtilisateur = this.findReponseByPosition(reponsesUtilisateur, position);

      if (!reponseUtilisateur) {
        // Aucune réponse
        return;
      }

      if (inputElement) {
        // Indique si la réponse est bonne
        inputElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
      }
    });
  }

  /**
   * Trouve une reponse par sa position
   * @param reponsesUtilisateur liste de réponse
   * @param position position à chercher
   * @returns element trouver
   */
  findReponseByPosition(reponsesUtilisateur: ReponseUtilisateur[], position: number): ReponseUtilisateur | undefined {
    return reponsesUtilisateur.find((reponseUtilisateur) => reponseUtilisateur.position === position);
  }
}
