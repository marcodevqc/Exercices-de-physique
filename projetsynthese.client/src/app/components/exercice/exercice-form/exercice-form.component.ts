import { Component, OnInit, OnDestroy, ViewChild, Renderer2, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import * as bootstrap from 'bootstrap';
import { Question, TypeQuestion } from '../../../models/question/question';
import { Variable } from '../../../models/variable';
import { Unite } from '../../../models/unite';
import { Location } from '@angular/common'
import { QuestionService } from '../../../services/question/question.service';
import { ConstantesUnitesService } from '../../../services/constantesUnites/constantes-unites.service';
import { VariableNumeriqueService } from '../../../services/variableNumerique/variable-numerique.service';
import { Indice } from '../../../models/indice';
import { Exercice } from '../../../models/exercice';
import { AjoutQuestionCarteComponent } from '../../question/ajout-question-carte/ajout-question-carte.component';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../../services/auth/auth.service';
import { ExcludeRange } from '../../../models/excluderange';
import { ToastService } from '../../../services/toast/toast.service';

@Component({
  selector: 'app-exercice-form',
  templateUrl: './exercice-form.component.html',
  styleUrls: ['./exercice-form.component.css']
})
export class ExerciceFormComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('enonce') rtb_enonce?: any;
  @ViewChild(AjoutQuestionCarteComponent) ajouterQuestionCarteComponentEnfant!: AjoutQuestionCarteComponent;

  numeroExercice = 0;

  safeHtmlContent: SafeHtml = '';
  auteurs = [1, 2, 3]; // Liste temporaire d'auteurs
  formuleKatex?: string;
  exercice?: Exercice;
  activiteId?: number;
  id?: number;
  redirecRoute?: string; // Route de redirection après la soumission
  type?: string;
  private isEditing = true;
  private isClone = false;
  public editorContent = ''; // Ajout d'une variable pour le contenu de l'éditeur
  expand?: number = 0;// variable pour savoir qu'elle carte ouvrir * temporaire
  liste_ajout_question: Question[] = [];
  modeModifier: boolean | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  newVarNom = ''; // Nom de la variable
  newVarMin: number | null = null; // Valeur minimale de la variable
  newVarMax: number | null = null; // Valeur maximale de la variable
  newVarIncrement: number | null = null; // Bond de la variable
  newVarUnite = ''; // Unite de mesure de la variable

  titre = '';
  update_variables: Variable[] = [];// Tableau pour stocker les variables pour la modification d'une variable
  variables: Variable[] = []; // Tableau pour stocker les variables ajoutées
  constantes: Variable[] = []; //liste des constantes
  listeVariableClavier: string[] = [];
  unites: Unite[] = []; //liste des unitées 
  private editingIndex: number | null = null;

  // Variables pour la gestion des indices
  newIndiceText = ''; // Texte de l'indice à ajouter
  newIndiceEssaies = 1; // Nombre d'essais pour l'indice

  //exercie test
  newExercice?: Exercice;
  apercuExercice?: Exercice;
  //pour le modal apercu
  isModalOpen = false;
  modalInstance: bootstrap.Modal | null = null;

  // Déclarez la propriété `submitted`
  submitted = false;

  // Propriété pour afficher les messages d'erreur généraux
  errorMessage = '';

  // Propriété pour stocker les erreurs de validation
  errors = {
    nom: '',
    min: '',
    max: '',
    increment: '',
    unite: ''
  };

  errorsExcludeRangeMap: { [key: string]: { start: string, end: string } } = {};
  excludeRangeMap: { [key: string]: { start: number, end: number } } = {};

  //Erreurs pour le titre et l'énoncé
  errorsForm: { titre: boolean; enonce: boolean } = { titre: false, enonce: false };


  // propriétés pour les plages d'exclusion
  newExcludeRangeStart: number | null = null;
  newExcludeRangeEnd: number | null = null;
  excludeRangeErrors = {
    start: '',
    end: ''
  };

  errorsExcludeRange = {
    start: '',
    end: ''
  };

  newExcludeRange = {
    start: 0,
    end: 0
  };

  erreurValidationQuestion = false;

  // Abonnements
  private abonnementExercice!: Subscription;
  private abonnementQuestion!: Subscription;
  private abonnementRoute: Subscription | undefined;
  private abonnementModifierRoute!: Subscription;
  private subscriptions: Subscription = new Subscription();
  constructor(
    private cdRef: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private exerciceService: ExerciceService,
    private questionService: QuestionService,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private location: Location,
    private renderer: Renderer2,
    private authService: AuthService,
    private constantesUnitesService: ConstantesUnitesService,
    private variableNumeriqueService: VariableNumeriqueService,
    private toastService: ToastService
  ) {
     const modalElement = document.getElementById('ApercuModal');
     if (modalElement) {
       this.modalInstance = new bootstrap.Modal(modalElement);
     }  
  }

  /**
   * Retourne à la page précédente.
   * Cette méthode utilise l'historique de navigation pour rediriger vers la page précédente.
   */
  retour(): void {
    this.isModalOpen = false;

    // Fermer le modal
    const modalElement = document.getElementById('ApercuModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
        // afficher un message toast selon l'action
        if (this.isEditing && this.exercice) {
          this.toastService.show("L'exercice a été modifier avec succès !", 'success');
        } else if (this.isClone && this.exercice) {
          this.toastService.show("L'exercice a été cloné avec succès !", 'success');
        } else {
          this.toastService.show("L'exercice a été ajouter avec succès !", 'success');
        }
      }
    }

    // redirect si success
    if (this.redirecRoute != null) {
      if (this.redirecRoute.includes('groupecours')) {
        this.router.navigate([this.redirecRoute], {
          queryParams: { redirectTo: 'mesgroupes' }
        });
      } else {
        this.router.navigate([this.redirecRoute]);
      }
    } else {
      this.location.back();
    }
  }


  /**
   * Vérifie si toutes les questions numériques sont valides
   */
  //private validateQuestionNumerique(): boolean {
  //  if (!this.liste_ajout_question?.length) {
  //    return true;
  //  }

  //  const numericQuestions = this.liste_ajout_question.filter(q => q.$type === TypeQuestion.Numerique);
  //  if (!numericQuestions.length) {
  //    return true;
  //  }

  //  return numericQuestions.every(q => q['isValid'] === true);
  //}

  private validateQuestions(): boolean {
    if (!this.liste_ajout_question?.length) {
      return true;
    }

    let isValid = true;

    this.liste_ajout_question.forEach(question => {
      if (question['isValid'] === false) {
        const questionTitre = this.sanitizeContent(question.enonce)
        this.toastService.show(`La question '${questionTitre}' est invalide`, 'error');
        isValid = false;
      }
    });

    return isValid;
  }

  /**
   * Vérifie si le formulaire peut être soumis
   */
  peutSubmitForm(): boolean {
    // Vérification du titre et de l'énoncé
    if (!this.titre?.trim() || !this.editorContent) {
      return false;
    }

    // Vérification des questions numériques
    return this.validateQuestions();
  }

  /**
   * Méthode appelée lors de l'initialisation du composant.
   * Elle récupère l'ID de l'activité et les informations de redirection.
   */
  ngOnInit(): void {
    // Initialiser les tooltips du formulaire
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });

    this.loadConstantes();
    this.loadUnites();
    this.abonnementRoute = this.route.queryParamMap.subscribe(params => {
      const cloneId = params.get('clone');
      const redirectParam = params.get('redirectTo');
      if (redirectParam) {
        this.redirecRoute = redirectParam;
      }
      if (cloneId) {
        this.isEditing = false;
        this.isClone = true;
        this.loadExercice(Number(cloneId));
      }
    })

    this.route.paramMap.subscribe(params => {
      this.activiteId = Number(params.get('activiteId'));
    });

    // Verifier si c'est pour modifier
    const modeModifier = this.router.url.includes('modifier');
    if (modeModifier) {
      this.abonnementModifierRoute = this.route.params.subscribe(param => {
        const idExercice = param["exerciceId"];
        if (idExercice) {
          this.loadExercice(idExercice);
        }
      })
    }

    //Get le prochain numéro d'exericie a afficher.
    this.subscriptions = this.exerciceService.getProchainNumeroExercice(this.activiteId ?? 1).subscribe(
      (data) => {
        this.numeroExercice = data;
      },
      (error) => {
        console.error("Erreur lors d'essayer d'avoir le prochain numéro d'exercice pour une activité: ", error);
      }
    );
  }

  ngAfterViewInit(): void {
    this.syncVariablesAndConstantesWithDelay();
  }

  private syncVariablesAndConstantesWithDelay(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = setTimeout(() => {
      this.syncVariablesAndConstantesWithService();
    }, 500); // Delay of 0.5 seconds
  }

  //Méthode appelé par l'event du clavier qui retourne la formule Katex
  setFormuleKatex(viewModeLatex: string[]): void {
    const forbiddenPattern = /^\s*§.*§\s*$/; //regex pour ne pas mettre 
    //Envoie à un enoncé
    if (viewModeLatex[1] == "enonce") {
      console.log('editor ' + viewModeLatex[0])
      if (forbiddenPattern.test(viewModeLatex[0])) {
        this.editorContent = this.rtb_enonce._editorContent + ' ' + viewModeLatex[0].trim() + ' ';
      } else {
        this.formuleKatex = viewModeLatex[0];
        this.editorContent = this.rtb_enonce._editorContent + '<span> {$${ ' + viewModeLatex[0] + ' }$$} </span>';
      }
    }
    //Envoie à une question
    else if (viewModeLatex[1].startsWith("question-")) {
      const richTextBoxAModif = document.getElementById(viewModeLatex[1]);
      if (richTextBoxAModif) {
        const element = richTextBoxAModif.children[0].children[1].children[0]; // Pour les RTB
        if (element) {
          if (forbiddenPattern.test(viewModeLatex[0])) {
            element.innerHTML = element.innerHTML + ' ' + viewModeLatex[0].trim() + ' ';
          } else {
            element.innerHTML = element.innerHTML + '<span> {$${ ' + viewModeLatex[0] + ' }$$} </span>';
          }
        }
      }
    }
    //Envoie à une solution
    else if (viewModeLatex[1].startsWith("solution-")) {
      const solutionAModifie = document.getElementById(viewModeLatex[1]) as HTMLInputElement;
      if (solutionAModifie) {
        const match = viewModeLatex[1].match(/solution-(\d+)/);
        if (match) {
          const indice: number = +match[1]
          solutionAModifie.value = viewModeLatex[0]

          //Méthodes de components enfant qui update l'html comme le render de formules
          this.ajouterQuestionCarteComponentEnfant.appelerUpdateMath(indice);
        }
      }
    }
    //Envoie à un indice
    else if (viewModeLatex[1].startsWith("indice-")) {
      const indiceAModifie = document.getElementById(viewModeLatex[1]) as HTMLInputElement;
      if (indiceAModifie) {
        const element = indiceAModifie.children[0].children[1].children[0]; // Pour les RTB
        if (element) {
          if (forbiddenPattern.test(viewModeLatex[0])) {
            element.innerHTML = element.innerHTML + ' ' + viewModeLatex[0].trim() + ' ';
          } else {
            element.innerHTML = element.innerHTML + '<span> {$${ ' + viewModeLatex[0] + ' }$$} </span>';
          }
        }
      }
    }
    //Envoie à une démarche
    else if (viewModeLatex[1].startsWith("demarche-")) {
      const demarcheAModifie = document.getElementById(viewModeLatex[1]) as HTMLInputElement;
      if (demarcheAModifie) {
        const element = demarcheAModifie.children[0].children[1].children[0]; // Pour les RTB
        if (element) {
          if (forbiddenPattern.test(viewModeLatex[0])) {
            element.innerHTML = element.innerHTML + ' ' + viewModeLatex[0].trim() + ' ';
          } else {
            element.innerHTML = element.innerHTML + '<span> {$${ ' + viewModeLatex[0] + ' }$$} </span>';
          }
        }
      }
    }
    //Envoie à une question à choix simples
    else if (viewModeLatex[1].startsWith("simple-")) {
      const simpleAModifie = document.getElementById(viewModeLatex[1]) as HTMLInputElement;
      if (simpleAModifie) {
        if (forbiddenPattern.test(viewModeLatex[0])) {
          simpleAModifie.value = ' ' + viewModeLatex[0].trim() + ' ';
        } else {
          simpleAModifie.value = '{$${' + viewModeLatex[0] + '}$$}';
        }
      }
    }
    //Envoie à une variable
    else if (viewModeLatex[1].startsWith("variable")) {
      const variableAModifie = document.getElementById(viewModeLatex[1]) as HTMLInputElement;
      if (variableAModifie) {
        variableAModifie.value = viewModeLatex[0].trim();
        this.cdRef.detectChanges();  // Force Angular à détecter les changements
      }
    }
    else {
      console.error("Destination de la formule incompatible ou non existante")
      this.toastService.show("Destination de la formule incompatible ou non existante", 'error');
    }
  }

  /**
   * Charge les détails de l'exercice à partir de son identifiant.
   * @param id - L'identifiant de l'exercice à charger.
   */
  private loadExercice(id: number): void {
    this.abonnementExercice = this.exerciceService.getExercice(id).subscribe({
      next: (data) => {
        this.exercice = data;
        this.titre = data.titre;
        this.editorContent = data.enonce || '';

        // Gestion améliorée des variables et leurs plages d'exclusion
        if (this.isClone) {
          // Pour le clonage, réinitialiser les IDs
          this.variables = data.variables ?
            data.variables.map(variable => ({
              ...variable,
              id: 0,
              excludeRanges: variable.excludeRanges?.map(range => ({
                ...range,
                id: 0,
                variableId: 0
              })) || []
            })) : [];

          // Initialiser les formulaires pour chaque variable
          this.variables.forEach(variable => {
            this.excludeRangeMap[variable.nom] = {
              start: 0,
              end: 0
            };
          });

          this.setQuestionsClone(data.questions);
        } else {
          // Pour la modification, garder les IDs existants
          this.variables = data.variables ?
            data.variables.map(variable => ({
              ...variable,
              excludeRanges: variable.excludeRanges || []
            })) : [];

          // Initialiser les formulaires pour chaque variable
          this.variables.forEach(variable => {
            this.excludeRangeMap[variable.nom] = {
              start: 0,
              end: 0
            };
          });
        }

        this.liste_ajout_question = data.questions;
        this.safeHtmlContent = this.sanitizer.bypassSecurityTrustHtml(this.exercice?.enonce);
      },
      error: () => this.toastService.show("Erreur lors du chargement de l'exercice", 'error')
    });
  }

  // Méthode pour vérifier si le nom contient uniquement des lettres
  isAlpha(value: string): boolean {
    return /^[A-Za-z]+$/.test(value); // Renvoie true si la valeur contient uniquement des lettres
  }

  /**
   * Ajoute une variable au formulaire.
   */
  ajouterVariable() {
    const max = this.newVarMax ?? 2; // Valeur par défaut si `newVarMax` est null
    const min = this.newVarMin ?? 1; // Valeur par défaut si `newVarMin` est null
    const increment = this.newVarIncrement ?? 0.01; // Valeur par défaut si `newVarIncrement` est null

    this.submitted = true; // Activer l'affichage des erreurs

    // Réinitialisation des messages d'erreur avant la validation
    this.errors = {
      nom: '',
      min: '',
      max: '',
      increment: '',
      unite: ''
    };

    // Validation des champs
    let formIsValid = true;

    // Validation du nom : il ne doit pas être vide et ne doit pas être un nombre
    if (!this.newVarNom || !isNaN(Number(this.newVarNom))) {
      if (!this.newVarNom) {
        this.errors.nom = 'Le nom de la variable est requis.';
      } else {
        this.errors.nom = 'Le nom de la variable ne peut pas être un nombre.';
      }
      formIsValid = false;
    }

    // Vérification que la valeur minimale est inférieure à la valeur maximale
    if (min > max) {
      this.errors.min = 'La valeur minimale doit être inférieure à la valeur maximale';
      formIsValid = false;
    }

    // Vérification que la valeur maximale est supérieure à la valeur minimale
    if (max < min) {
      this.errors.max = 'La valeur maximale doit être supérieure à la valeur minimale.';
      formIsValid = false;
    }

    // Validation de l'incrément
    if (increment <= 0) {
      this.errors.increment = 'L\'incrément doit être supérieur à 0.';
      formIsValid = false;
    }

    // Validation de l'unité
    if (!this.newVarUnite) {
      this.errors.unite = 'L\'unité de la variable est requise.';
      formIsValid = false;
    }

    if (formIsValid) {
      const newVariableString = ` §${this.newVarNom}§ `;

      if (this.editingIndex !== null) {
        // Si une variable est en cours d'édition, on modifie cette variable
        const oldVariableString = `{${this.update_variables[this.editingIndex].nom}: ${this.update_variables[this.editingIndex].min}-${this.update_variables[this.editingIndex].max}}`;
        this.editorContent = this.editorContent.replace(oldVariableString, newVariableString);
        this.variables.splice(this.editingIndex, 0, {
          nom: this.newVarNom,
          min,
          max,
          increment,
          unite: this.newVarUnite,
          excludeRanges: []
        });
      } else {
        // Ajout de la nouvelle variable à la liste
        this.variables.push({
          nom: this.newVarNom,
          min,
          max,
          increment,
          unite: this.newVarUnite,
          excludeRanges: []
        });
        this.editorContent += newVariableString;
      }

      // Initialiser le formulaire des plages d'exclusion pour cette variable
      this.excludeRangeMap[this.newVarNom] = {
        start: 0,
        end: 0
      };

      // Réinitialisation des champs
      this.newVarNom = '';
      this.newVarMin = null;
      this.newVarMax = null;
      this.newVarIncrement = null;
      this.newVarUnite = '';
      this.editingIndex = null;
    }
  }

  /**
   * 
   * @param variableNom
   */
  initializeExcludeRangeForVariable(variableNom: string) {
    if (!this.excludeRangeMap[variableNom]) {
      this.excludeRangeMap[variableNom] = {
        start: 0,
        end: 0
      };
    }
  }

  /**
 * Ajoute une plage d'exclusion à une variable
 * @param variable La variable à laquelle ajouter la plage d'exclusion
 */
  ajouterExcludeRange(variable: Variable, event: Event) {
    event.preventDefault();

    const rangeForVariable = this.excludeRangeMap[variable.nom];
    if (!rangeForVariable) {
      return;
    }

    // Initialiser ou réinitialiser les erreurs pour cette variable spécifique
    this.errorsExcludeRangeMap[variable.nom] = {
      start: '',
      end: ''
    };

    let formValide = true;

    // Vérifier si les valeurs sont nulles
    if (rangeForVariable.start === null || rangeForVariable.start === undefined) {
      this.errorsExcludeRangeMap[variable.nom].start = 'La valeur de début est requise';
      formValide = false;
    }

    if (rangeForVariable.end === null || rangeForVariable.end === undefined) {
      this.errorsExcludeRangeMap[variable.nom].end = 'La valeur de fin est requise';
      formValide = false;
    }

    if (!formValide) return;

    // Vérifier que la plage de début est plus petite que la fin
    if (rangeForVariable.start >= rangeForVariable.end) {
      this.errorsExcludeRangeMap[variable.nom].start = 'La valeur de début doit être inférieure à la valeur de fin';
      formValide = false;
    }

    // Vérifier que les valeurs sont dans les limites de la variable
    if (rangeForVariable.start < variable.min || rangeForVariable.start > variable.max) {
      this.errorsExcludeRangeMap[variable.nom].start =
        `La valeur de début doit être entre ${variable.min} et ${variable.max}`;
      formValide = false;
    }

    if (rangeForVariable.end < variable.min || rangeForVariable.end > variable.max) {
      this.errorsExcludeRangeMap[variable.nom].end =
        `La valeur de fin doit être entre ${variable.min} et ${variable.max}`;
      formValide = false;
    }


    // Vérifier le chevauchement avec les plages existantes de manière plus précise
    if (variable.excludeRanges && variable.excludeRanges.length > 0) {
      const hasOverlap = variable.excludeRanges.some(range => {
        // Vérifie tous les cas de chevauchement possibles
        const startOverlap = rangeForVariable.start >= range.start && rangeForVariable.start <= range.end;
        const endOverlap = rangeForVariable.end >= range.start && rangeForVariable.end <= range.end;
        const encompassesRange = rangeForVariable.start <= range.start && rangeForVariable.end >= range.end;

        return startOverlap || endOverlap || encompassesRange;
      });

      if (hasOverlap) {
        this.errorsExcludeRangeMap[variable.nom].start =
          'Cette plage chevauche une plage d\'exclusion existante';
        formValide = false;
      }
    }

    if (!formValide) return;

    // Initialiser le tableau des plages d'exclusion si nécessaire
    if (!variable.excludeRanges) {
      variable.excludeRanges = [];
    }

    // Ajouter la nouvelle plage
    variable.excludeRanges.push({
      start: rangeForVariable.start,
      end: rangeForVariable.end
    });

    // Trier les plages d'exclusion par ordre croissant
    variable.excludeRanges.sort((a, b) => a.start - b.start);

    // Réinitialiser le formulaire pour cette variable
    this.excludeRangeMap[variable.nom] = {
      start: 0,
      end: 0
    };

    // Afficher un message de succès
    this.toastService.show('Plage d\'exclusion ajoutée avec succès', 'success');
  }

  /**
  * Supprime une plage d'exclusion d'une variable
  * @param variable La variable concernée
  * @param plageExclusion La plage d'exclusion à supprimer
  */
  supprimerExcludeRange(variable: Variable, index: number) {
    if (variable.excludeRanges) {
      variable.excludeRanges.splice(index, 1);
    }
  }


  /**
   * Méthode pour supprimer une variable du rich text box
   * @param variableString
   */
  supprimerVariable(variable: Variable) {
    this.variableNumeriqueService.removeVariable(variable.nom)
    this.variables = this.variables.filter(v => v !== variable);

  }

  /**
 * Ajoute un nouvel indice à une question spécifique.
 * @param questionIndex - L'index de la question dans la liste.
 */
  addIndice(questionIndex: number) {
    const question = this.liste_ajout_question?.[questionIndex];
    if (question && question.indices) {
      const newIndice: Indice = {
        id: 0, // ID temporaire qui sera défini par le backend
        indiceText: this.newIndiceText,
        essaies: this.newIndiceEssaies,
        questionId: 0 // Sera lié à une question lors de l'enregistrement
      };
      question.indices.push(newIndice);
      this.newIndiceText = ''; // Réinitialiser le texte de l'indice
      this.newIndiceEssaies = 1; // Réinitialiser à 1 essai
    }
  }

  /**
   * Supprime un indice d'une question.
   * @param questionIndex - L'index de la question dans la liste.
   * @param indice - L'indice à supprimer.
   */
  removeIndice(questionIndex: number, indice: Indice) {
    const question = this.liste_ajout_question?.[questionIndex];
    if (question && question.indices) {
      const indiceIndex = question.indices.indexOf(indice);
      if (indiceIndex !== -1) {
        question.indices.splice(indiceIndex, 1);
      }
    }
  }


  /**
   * Méthode pour ajouter une question
   */
  ajoutQuestion(): void {
    if (
      this.liste_ajout_question && this.liste_ajout_question.length > 0) {
      const dernierId = this.liste_ajout_question[this.liste_ajout_question.length - 1].id;
      const nouvelleQuestion = {
        $type: TypeQuestion.Vide,
        id: dernierId + 1,
        enonce: '',
        exerciceId: 1,
        demanderDemarche: false,
        indices: [],
        reponsesUtilisateur: [],
        isValid: false
      };
      this.liste_ajout_question.push(nouvelleQuestion);
    } else {
      this.liste_ajout_question = [
        {
          $type: TypeQuestion.Vide,
          id: 1,
          enonce: '',
          exerciceId: 1,
          demanderDemarche: false,
          indices: [],
          reponsesUtilisateur: [],
          isValid: false
        }
      ];
    }
  }

  /**
   * Méthode qui soumet le formulaire de création/modification d'exercice
   */
  onSubmit(): void {
    this.submitted = true;
    this.erreurValidationQuestion = false;

    this.errorsForm = { titre: false, enonce: false };

    // Validation pour le titre et l'énoncé
    if (!this.titre.trim()) {
      this.errorsForm.titre = true;
    }

    if (!this.editorContent) {
      this.errorsForm.enonce = true;
    }

    if (this.errorsForm.titre || this.errorsForm.enonce) {
      return;
    }

    // Validation des plages d'exclusion
    let exclusionRangesValides = true;

    for (const variable of this.variables) {
      if (!variable.excludeRanges) continue;

      // Vérifier que les plages sont dans l'ordre et ne se chevauchent pas
      const plagesTriees = [...variable.excludeRanges].sort((a, b) => a.start - b.start);

      for (let i = 0; i < plagesTriees.length; i++) {
        const range = plagesTriees[i];

        // Vérifier les valeurs nulles
        if (range.start === null || range.end === null) {
          this.toastService.show(
            `Valeurs invalides dans les plages d'exclusion pour ${variable.nom}`,
            'error'
          );
          exclusionRangesValides = false;
          break;
        }

        // Vérifier les limites
        if (range.start < variable.min || range.end > variable.max) {
          this.toastService.show(
            `Plage d'exclusion hors limites pour ${variable.nom}`,
            'error'
          );
          exclusionRangesValides = false;
          break;
        }

        // Vérifier l'ordre de la plage
        if (range.start >= range.end) {
          this.toastService.show(
            `Plage d'exclusion invalide pour ${variable.nom}: le début doit être inférieur à la fin`,
            'error'
          );
          exclusionRangesValides = false;
          break;
        }

        // Vérifier le chevauchement avec la plage suivante
        if (i < plagesTriees.length - 1 && range.end >= plagesTriees[i + 1].start) {
          this.toastService.show(
            `Chevauchement détecté dans les plages d'exclusion pour ${variable.nom}`,
            'error'
          );
          exclusionRangesValides = false;
          break;
        }
      }

      if (!exclusionRangesValides) break;
    }

    if (!exclusionRangesValides) {
      return;
    }

    if (!this.validateQuestions()) {
      this.erreurValidationQuestion = true; // Définir l'erreur
      return;
    }

    // Get author information from AuthService before proceeding
    this.authService.getUserInfo().subscribe({
      next: userInfo => {
        if (this.isEditing && this.exercice) {
          // Mise à jour de l'exercice existant
          this.modifierObjectQuestion(this.exercice);
          this.exerciceService.modifierExercice(this.exercice.id, this.exercice, this.liste_ajout_question).subscribe(
            (data: any) => {
              this.apercuExercice = data;
              if (this.apercuExercice !== undefined) {
                this.openModal();
              }
            },
            (error) => {
              this.toastService.show("Erreur lors de la mise à jour de l'exercice", 'error');
            }
          );
        } else if (this.isClone && this.exercice) {
          this.newExercice = {
            id: 0,
            titre: this.titre,
            enonce: this.sanitizeContent(this.editorContent),
            questions: [],
            activiteId: this.activiteId || 0,
            demarcheDisponible: false,
            variables: this.variables,
            auteurUtilisateurId: userInfo.id,

            isPublique: false,
          };

          this.exerciceService.ajouterExercice(this.newExercice, this.liste_ajout_question).subscribe(
            (data: any) => {
              this.apercuExercice = data;
              if (this.apercuExercice !== undefined) {
                this.openModal();
              }
            },
            error => {
              this.toastService.show("Erreur lors de la création de l'exercice", 'error');
            }
          );
        } else {
          this.newExercice = {
            id: 0,
            titre: this.titre,
            enonce: this.sanitizeContent(this.editorContent),
            questions: [],
            activiteId: this.activiteId || 0,
            demarcheDisponible: false,
            variables: this.variables,
            auteurUtilisateurId: userInfo.id,
            auteur: {
              id: 1,
              utilisateurId: userInfo.id,
              noEnseignant: userInfo.id,
              nom: userInfo.nom,
              prenom: userInfo.prenom
            },
            isPublique: false,
          };

          this.exerciceService.ajouterExercice(this.newExercice, this.liste_ajout_question).subscribe(
            (data: any) => {
              this.apercuExercice = data;
              if (this.apercuExercice !== undefined) {
                this.openModal();
              }
            },
            error => {
              this.toastService.show("Erreur lors de la création de l'exercice", 'error');
            }
          );
        }
      },
      error: error => {
        this.toastService.show("Erreur de connexion, incapable de retrouver l'info utilisateur.", 'error');
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  /**
   * pour ouvrir le modal d'apercu
   */
  openModal(): void {
    this.isModalOpen = true;
    setTimeout(() => {
      const modalElement = document.getElementById('ApercuModal');
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }, 1);
  }

  closeModal() {
    this.isModalOpen = false;

    // Fermer le modal
    const modalElement = document.getElementById('ApercuModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }

    if (!this.exercice || this.isClone) {
      const id = this.apercuExercice?.id
      if (id != null) {
        this.router.navigate(['/enseignant/exercice/modifier', id], {
          queryParams: { redirectTo: this.redirecRoute }
        });
      }
    }
  }

  /**
 * Méthode pour filtrer la liste this.variables
 * @param variableString
 */
  filterVariablesArray(variableString: string): void {
    // Supprime la variable de la liste des variables
    const [nom, minMax] = variableString.replace(/[{}]/g, '').split(':');
    const [min, max] = minMax.split('-').map(Number);

    this.variables = this.variables.filter(item =>
      item.nom !== nom.trim() || item.min !== min || item.max !== max
    );
  }

  /**
   * Méthode pour sanitize le contenu du rich text box et retirer les tags html
   * @returns
   */
  sanitizeContent(content: string): string {
    content = content.replace(/<p>/g, '');
    content = content.replace(/<\/p>/g, '');
    return content;
  }

  /**
   * Méthode pour ajouter les tag html P au debut et a la fin
   * pour re-ajouter le content au rich text box
   * @param content
   * @returns
   */
  ajouterPTags(content: string): string {
    return `<p>${content}</p>`;
  }

  /**
   * Méthode pour garder l'état des variables dans le ngModel à jour
   * @param item
   * @returns
   */
  trackByFn(item: any) {
    return item;
  }

  /**
   * Méthode pour modifier et assigner les valeurs modifier
   * à l'objet
   */
  modifierObjectQuestion(exercice: Exercice): void {
    exercice.titre = this.titre
    exercice.enonce = this.sanitizeContent(this.editorContent);
    exercice.variables = this.variables;
    exercice.questions = [];
  }

  /**
   * Méthode pour avoir un auteur au hasard *temporaire
   * @returns
   */
  getRandomAuteur() {
    const randomIndex = Math.floor(Math.random() * this.auteurs.length);
    return this.auteurs[randomIndex];
  };

  /**
   * Méthode pour set up les indices des questions pour être cloner
   * @param liste
   * @returns
   */
  setQuestionsClone(liste: Question[]): Question[] {
    // loop et set le id des indices a zéro
    liste.forEach(qustn => {
      if (qustn.indices.length > 0) {
        qustn.indices.forEach(indice => {
          indice.id = 0;
        });
      }
    })
    return liste
  }


  /**
   * va chercher les constantes dans l'api
   */
  private loadConstantes(): void {
    const sub = this.constantesUnitesService.getConstantes().subscribe(data => {
      this.constantes = data;
      this.syncVariablesAndConstantesWithService();
    });
    this.subscriptions.add(sub);
  }
  

  private syncVariablesAndConstantesWithService(): void {

    if (this.variables?.length) {
      this.variables.forEach(variable => {
        this.variableNumeriqueService.addOrUpdateVariable(variable.nom, variable.nom);
      });
    } else {
      console.warn('No variables to sync');
    }

    if (this.constantes?.length) {
      this.constantes.forEach(constante => {
        this.variableNumeriqueService.addOrUpdateVariable(constante.nom, constante.nom);
      });
    } else {
      console.warn('No constantes to sync');
    }
  }

  /**
   * va cherhcer les unité dans l'api
   */
  private loadUnites(): void {
    const sub = this.constantesUnitesService.getUnites().subscribe(data => {
      this.unites = data;
    });
    this.subscriptions.add(sub);
  }

  /**
   * Méthode pour les désabonnement des observables
   */
  ngOnDestroy(): void {
    if (this.abonnementExercice) {
      this.abonnementExercice.unsubscribe();
    }
    if (this.abonnementRoute) {
      this.abonnementRoute.unsubscribe();
    }
    this.subscriptions.unsubscribe();
    this.variableNumeriqueService.clearVariables();
  }

  /**
   * Méthode pour cibler l'output du clavier Katex
   * @param id Id de la cible
   */
  setWhereIsRTB(id?: string): void {
    const element = document.getElementById("whereIsRTB");
    if (element) {
      element.innerHTML = "" + id;
      const invisibleModalButton = document.getElementById("InvisibleButton");
      if (invisibleModalButton) { invisibleModalButton.click(); }
    }
    this.syncVariablesAndConstantesWithService();
  }
}
