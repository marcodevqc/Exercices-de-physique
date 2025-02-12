import { Component, Input, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { ShowEtudiantQuestionBaseComponent } from '../show-etudiant-question-base/show-etudiant-question-base.component';
import { Subscription } from 'rxjs';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { ReponseUtilisateur } from '../../../models/reponse-utilisateur';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { StatusService } from '../../../services/status/status.service';
import { QuestionNumerique } from '../../../models/question/question-numerique';
import katex from 'katex';
import { LatexService, CalculateLatexRequest } from '../../../services/mathcomputing/mathcomputing.service';
import { Variable } from '../../../models/variable';
import { Reponse } from '../../../models/reponse/reponse';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Indice } from '../../../models/indice';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-show-etudiant-question-numerique',
  templateUrl: './show-etudiant-question-numerique.component.html',
  styleUrl: './show-etudiant-question-numerique.component.css'
})
export class ShowEtudiantQuestionNumeriqueComponent extends ShowEtudiantQuestionBaseComponent implements OnDestroy, OnInit {
  @Input() exerciceInstance: ExerciceInstance | undefined;
  @Input() exercice_variables: Variable[] = []; 
  @Input() apercu_exercice: boolean | null = null;
  @Input() dictVariables: Record<string, string> = {};

  solutionVisible: boolean = false;
  isAnswerCorrect: boolean = false;
  reponse_apercu: string | null = null;
  calculErrorMessage = '';
  questionNumerique: QuestionNumerique | undefined;
  sanitizedDemarche: SafeHtml | undefined;
  sanitizedReponse: SafeHtml | undefined;

  entreUtilisateur = '';
  isSubmitting = false;
  abonnementRepondre: Subscription | null = null;
  isBoutonRepondreVisible = true;
  questioninstSub: Subscription | undefined;
  latexSub: Subscription | undefined;

  isModalVisible: boolean = false;
  clickCount: number = 0;
  showHint: boolean = false;
  hint: Indice | undefined;
  filteredIndices: Indice[] = [];

  constructor(
    private exerciceInstanceService: ExerciceInstanceService,
    private katexVariableRenderService: KatexVariableRenderService,
    private latexService: LatexService,
    private statusService: StatusService,
    private sanitizer: DomSanitizer) {
    super()
  }

  renderKatex(reponse: Reponse): void {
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['exerciceInstance'] && this.exerciceInstance) {
      // Abonnement pour obtenir la reponse utilisateur
      this.questioninstSub = this.exerciceInstanceService.getReponsesUtilisateur(this.exerciceInstance.id, this.question.id).subscribe(
        (reponsesUtilisateur) => {
          if (reponsesUtilisateur.length > 0) {
            this.appliquerChangementsAffichage(reponsesUtilisateur[0]);
            // Vérifier si la réponse est correcte (en utilisant une valeur par défaut si `isCorrect` est `undefined`)
            this.isAnswerCorrect = reponsesUtilisateur[0].isCorrect !== undefined ? reponsesUtilisateur[0].isCorrect : false;
            this.solutionVisible = this.isAnswerCorrect; // Si la réponse est correcte, activer le bouton "Voir la solution"
            }
        },
        (error) => {
          console.warn('Erreur lors du chargement de la question instance', error);
        }
      );
    }
  }

  ngOnInit(): void {
    // Vérifiez si la question est définie avant de la typer
    if (this.question) {
      this.questionNumerique = this.question as QuestionNumerique;

      if (this.apercu_exercice) {
        this.getListVariables();
        this.getReponseApercu();
      }

      // Vérifiez que dictVariables et reponses sont disponibles
      if (this.dictVariables && this.questionNumerique?.reponses?.[0]?.valeur) {
        const abracadabraAlakazam = "{$${ " + this.questionNumerique.reponses[0].valeur + " }$$}";

        // Sanitize le contenu de la réponse si elle existe
        this.sanitizedReponse = this.katexVariableRenderService.render(
          abracadabraAlakazam,
          this.dictVariables
        );
      }

      // Vérifiez que demarche est disponible
      if (this.questionNumerique?.demarche && this.dictVariables) {
        this.sanitizedDemarche = this.katexVariableRenderService.render(
          this.questionNumerique.demarche,
          this.dictVariables
        );
      }
    } else {
      console.warn('La question n\'est pas définie');
    }
  }

  AfficherRender(): void {
    this.questionNumerique = this.question as QuestionNumerique;

    // Vérifiez que dictVariables et reponses sont disponibles
    if (this.dictVariables && this.questionNumerique?.reponses?.[0]?.valeur) {
      const abracadabraAlakazam = "{$${ " + this.questionNumerique.reponses[0].valeur + " }$$}";

      // Sanitize le contenu de la réponse si elle existe
      this.sanitizedReponse = this.katexVariableRenderService.render(
        abracadabraAlakazam,
        this.dictVariables
      );
    }

    // Vérifiez que demarche est disponible
    if (this.questionNumerique?.demarche && this.dictVariables) {
      this.sanitizedDemarche = this.katexVariableRenderService.render(
        this.questionNumerique.demarche,
        this.dictVariables
      );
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
    if (this.questionNumerique?.indices) {
      this.filteredIndices = this.questionNumerique.indices.filter(indice => {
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
  appliquerChangementsAffichage(reponseUtilisateur: ReponseUtilisateur): void {
    const inputElement = document.getElementById(`reponse-${this.question.id}`) as HTMLInputElement;

    if (inputElement) {
      inputElement.value = reponseUtilisateur.valeur;
      inputElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
    }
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

      const reponseList = [this.entreUtilisateur.toString()];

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
   */
  handleReponseUtilisateur(reponsesUtilisateur: ReponseUtilisateur[]): void {
    const reponseUtilisateur = reponsesUtilisateur.at(0);

    if (reponseUtilisateur == undefined) {
      return;
    }

    const inputElement = document.getElementById(`reponse-${this.question.id}`) as HTMLInputElement;

    if (inputElement) {
      // Indique si la réponse est bonne
      inputElement.style.color = reponseUtilisateur.isCorrect ? 'green' : 'red';
    }
  }

  /**
 * Met en un dictionnaire les valeurs et leur instance
 * @returns un dictionaire clé valeur des nom de variables et leur valeur
 */
  getListVariables(): Record<string, number> {
    const dictionnaireVariable: Record<string, number> = {};
    this.exercice_variables.forEach((variable) => {
      const variableInstance = this.exerciceInstance?.variablesInstance?.find(obj => obj.variableId === variable.id);
      if (variableInstance !== undefined) {
        dictionnaireVariable[variable.nom] = variableInstance.valeur;
      }
    });
    return dictionnaireVariable;
  }

  /**
   * Méthode pour avoir la réponse calculé pour l'aperçu
   */
  getReponseApercu(): void {
    const reponseValeur = this.questionNumerique?.reponses[0].valeur;

    if (reponseValeur === undefined) {
      return;
    }

    const request: CalculateLatexRequest = {
      Expression: reponseValeur,
      Symboles: this.getListVariables()
    }
    const nbVariableVirgule = this.questionNumerique?.reponses[0].chiffreApresVirgule;
    this.latexSub = this.latexService.calculateLatex(request, nbVariableVirgule || 0).subscribe(
      (data) => {
        this.reponse_apercu = Number(parseFloat(data.toString()).toFixed(this.questionNumerique?.reponses[0].chiffreApresVirgule)).toString();
      },
      (error) => {
        console.log("Erreur calcule de la réponse.", error);
        this.calculErrorMessage = "La formule latex est invalide";
      }
    )
  }

  ngOnDestroy(): void {
    this.abonnementRepondre?.unsubscribe();
    this.questioninstSub?.unsubscribe();
    this.latexSub?.unsubscribe();
  }
}
