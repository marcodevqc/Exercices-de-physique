import { Component, Input, OnDestroy, SimpleChanges, OnInit } from '@angular/core';
import { ShowEtudiantQuestionBaseComponent } from '../show-etudiant-question-base/show-etudiant-question-base.component';
import { QuestionDeroulante } from '../../../models/question/question-deroulante';
import { ReponseDeroulante } from '../../../models/reponse/reponse-deroulante';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { Subscription } from 'rxjs';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { StatusService } from '../../../services/status/status.service';
import katex from 'katex';
import { Indice } from '../../../models/indice';
//import { IndicesModalComponent } from '../../assets/indices-modal/indices-modal.component';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-show-etudiant-question-deroulante',
  templateUrl: './show-etudiant-question-deroulante.component.html',
  styleUrl: './show-etudiant-question-deroulante.component.css'
})

export class ShowEtudiantQuestionDeroulanteComponent extends ShowEtudiantQuestionBaseComponent implements OnDestroy, OnInit {
  @Input() exerciceInstance: ExerciceInstance | undefined;
  @Input() apercu_exercice: boolean | null = null;
  @Input() dictVariables: Record<string, string> = {};

  segmentsTexte: SafeHtml[] = [];
  positionInput: number[] = [];
  reponses: string[] = [];
  isSubmitting = false;
  abonnementRepondre: Subscription | null = null;
  isBoutonRepondreVisible = true;
  questioninstSub: Subscription | undefined;
  questionDeroulante: QuestionDeroulante | undefined;

  isModalVisible: boolean = false;
  clickCount: number = 0;
  showHint: boolean = false;
  hint: Indice | undefined;
  filteredIndices: Indice[] = [];


  constructor(
    private sanitizer: DomSanitizer,
    private katexVariableRenderService: KatexVariableRenderService,
    private exerciceInstanceService: ExerciceInstanceService,
    private statusService: StatusService) {
    super()
  }

  ngOnInit() {
    // Stocke la question typé
    this.questionDeroulante = this.question as QuestionDeroulante;

    this.initialiseSegments();
  }


  openHintModal(): void {
    this.isModalVisible = true;
  }

  closeModal(): void {
    this.isModalVisible = false;
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['exerciceInstance'] && this.exerciceInstance) {
      // Abonnement pour obtenir la reponse utilisateur
      this.questioninstSub = this.exerciceInstanceService.getReponsesUtilisateur(this.exerciceInstance.id, this.question.id).subscribe(
        (reponsesUtilisateur) => {
          if (reponsesUtilisateur.length > 0) {
              this.appliquerChangementsAffichage(reponsesUtilisateur);
          }
        },
        (error) => {
          console.warn('Erreur lors du chargement des reponses utilisateur', error);
        }
      );
    }
    // Check si dictVariables change
    if (changes['dictVariables'] && changes['dictVariables'].currentValue) {
      this.initialiseSegments();
    }
  }

  ngOnDestroy(): void {
    this.abonnementRepondre?.unsubscribe();
    this.questioninstSub?.unsubscribe();
  }

   /**
   *  Filtre les indices dont le nombre d'essais est atteint
   */
  filterIndices(): void {
    if (this.questionDeroulante?.indices) {
      this.filteredIndices = this.questionDeroulante.indices.filter(indice => {
        return this.clickCount >= indice.essaies;
      });
    }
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

  renderKatex(reponse: ReponseDeroulante): void {
    const x = document.getElementById(`formula-${reponse.id}`);

    if (x !== null) {
      try {
        // get la réponse du service latex
        katex.render(reponse.valeur, x, {
          throwOnError: true
        });
      } catch {
        x.innerHTML = '<span class="fs-6 text-danger">expression Katex invalide</span>';
      }
    }
  }

  // Méthode dédiée pour appliquer les changements visuels
  appliquerChangementsAffichage(reponsesUtilisateur: ReponseUtilisateur[]): void {
    this.positionInput.forEach((position) => {
      const inputElement = document.getElementById(`reponse-${this.question.id}-${position}`) as HTMLInputElement;

      const reponseUtilisateur = this.findReponseByPosition(reponsesUtilisateur, position);

      if (inputElement && reponseUtilisateur) {
        inputElement.value = reponseUtilisateur.valeur;
        inputElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
      }
    });
  }

  private initialiseSegments(): void {
    if (!this.questionDeroulante?.reponseTexte) {
      return;
    }
    const strippedTexte = this.questionDeroulante.reponseTexte.replace(/<\/?p[^>]*>/g, '');


    // Étape 1 : Rendre le texte complet avec KaTeX et les variables
    const renderedSafeHtml = this.katexVariableRenderService.render(
      strippedTexte,
      this.dictVariables
    );

    // Étape 2 : Convertir SafeHtml en string pour manipulation
    const renderedTexte = this.safeHtmlToString(renderedSafeHtml);

    // Étape 3 : Expression régulière pour identifier les placeholders {1}, {2}, etc.
    const regex = /\{\d+\}/g;

    // Étape 4 : Diviser le texte en segments
    const rawSegments = renderedTexte.split(regex);

    // Étape 5 : Extraire les positions des inputs
    this.positionInput = (renderedTexte.match(regex) || []).map(id =>
      parseInt(id.replace(/\{|\}/g, ''), 10)
    );

    // Étape 6 : Initialiser les réponses comme tableau vide
    this.reponses = new Array(this.positionInput.length).fill('');

    // Étape 7 : Convertir chaque segment en SafeHtml pour affichage
    this.segmentsTexte = rawSegments.map(segment =>
      this.sanitizer.bypassSecurityTrustHtml(segment)
    );
  }

  /**
  * Convertit SafeHtml en string pour éviter les problèmes de manipulation.
  * @param safeHtml - L'objet SafeHtml à convertir.
  * @returns Le texte brut sous forme de chaîne.
  */
  private safeHtmlToString(safeHtml: SafeHtml): string {
    if (typeof safeHtml === 'string') {
      return safeHtml;
    }
    return (safeHtml as any)?.changingThisBreaksApplicationSecurity || '';
  }

  getReponseAtPosition(positionTexte: number) {
    const reponseOrdre = this.questionDeroulante?.reponses as ReponseDeroulante[];

    // Filtre les reponses avec la même position
    return reponseOrdre.filter(reponse => reponse.positionTexte === positionTexte);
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
   * Envoie les réponses
   */
  repondre(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.exerciceInstance === undefined) {
        reject('Instance d\'exercice non définie');
        return;
      }

      console.log(this.reponses)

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


    showHintIfNeeded(): boolean {
    return this.showHint;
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
