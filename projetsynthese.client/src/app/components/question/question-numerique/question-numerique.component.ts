import { ChangeDetectorRef, Component, Input, NgZone, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReponseNumerique } from '../../../models/reponse/reponse-numerique';
import { elementAt, Subscription } from 'rxjs';
import { TypeReponse } from '../../../models/reponse/reponse';
import { Router } from '@angular/router';
import katex from 'katex';
import { LatexValidationService } from '../../../services/latexvalidation/LatexValidationService.service';
import { ConstantesUnitesService } from '../../../services/constantesUnites/constantes-unites.service';
import { Unite } from '../../../models/unite';
import { VariableNumeriqueService } from '../../../services/variableNumerique/variable-numerique.service';

@Component({
  selector: 'app-question-numerique',
  templateUrl: './question-numerique.component.html',
  styleUrl: './question-numerique.component.css'
})
export class QuestionNumeriqueComponent implements OnInit, OnDestroy {
  @Input() question: any | null = null;// Objet Question, set a any afin de pouvoir implementer le type desire

  public editorContent = '';
  reponse: ReponseNumerique | null = null;
  activeDemarcheResolution = false;
  renderedFormulas: string[] = [];
  form: FormGroup;
  formuleErreur: string[] = [];
  formulaSubscriptions: Subscription[] = [];
  subscriptions: Subscription[] = [];
  variable: string[] = [];
  unites: Unite[] = []
  private modeModifier: boolean | null = null;
  hasInvalidFormulas = false;
  currentSolutionId: string | null = null; // Pour stocker l'ID de la solution actuelle

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private latexValidationService: LatexValidationService,
    private ngZone: NgZone,
    private constantesUnitesService: ConstantesUnitesService,
    private variableNumeriqueService: VariableNumeriqueService
  ) {
    this.form = this.fb.group({
      chiffreApresVirgule: [0, [Validators.required, Validators.min(0)]],
      demanderDemarche: [false],
      margeErreur: [0, [Validators.required, Validators.min(0)]],
      formulas: this.fb.array([]),
      variable: [],
      unite: []
    });
  }

  ngOnInit(): void {
    this.loadUnites()
    //va chercher les variable des réponse/question numérique pour le clavier
    if (this.reponse?.variable) {
      this.variableNumeriqueService.addOrUpdateVariable(this.reponse.variable, this.reponse.variable);
    }

    const modeModifier = this.router.url.includes('modifier')
    if (modeModifier) {
      this.modeModifier = modeModifier;
      if (this.question.reponses.length > 0) {
        this.reponse = this.question.reponses[0]
      } else if (this.question.reponses.length <= 0) {
        this.setNouvelleReponse();
      }

      this.form.get('chiffreApresVirgule')?.setValue(this.reponse?.chiffreApresVirgule);
      this.form.get('margeErreur')?.setValue(this.reponse?.margeErreur);
      this.form.get('variable')?.setValue(this.reponse?.variable);
      this.form.get('unite')?.setValue(this.reponse?.unite);
      if (this.reponse?.valeur !== '') {
        const formulasArray = this.form.get('formulas') as FormArray;
        formulasArray.push(this.fb.control(this.reponse?.valeur));
        this.subscribeToFormulaChanges(0);

        setTimeout(() => {
          this.validateAndRenderFormula(this.reponse?.valeur || '', 0);
        }, 0);

      }
    } else {
      this.setNouvelleReponse();
    }

    const chiffreVirguleSub = this.form.get('chiffreApresVirgule')?.valueChanges.subscribe(value => {
      if (this.reponse != null) {
        this.reponse.chiffreApresVirgule = value;
        this.updateReponse();
      }
    });
    this.subscriptions.push(chiffreVirguleSub!);

    const margeErreurSub = this.form.get('margeErreur')?.valueChanges.subscribe(value => {
      if (this.reponse != null) {
        this.reponse.margeErreur = value;
        this.updateReponse();
      }
    });
    this.subscriptions.push(margeErreurSub!);

    this.updateQuestionValidity();

    const variableSub = this.form.get('variable')?.valueChanges.subscribe(value => {
      if (this.reponse != null) {
        if (this.reponse.variable) {
          this.variableNumeriqueService.removeVariable(this.reponse.variable);
        }
        this.reponse.variable = value;
        this.updateReponse();
        if (this.reponse.variable) {
          this.variableNumeriqueService.addOrUpdateVariable(this.reponse.variable, this.reponse.variable);
        }
      }
    });
    this.subscriptions.push(variableSub!);

    const uniteSub = this.form.get('unite')?.valueChanges.subscribe(value => {
      if (this.reponse != null) {
        this.reponse.unite = value;
        this.updateReponse();
      }
    })
  }

  ngAfterViewInit() {
    this.formulasArray.controls.forEach((control, index) => {
      const formula = control.value;
      if (formula) {
        this.validateAndRenderFormula(formula, index);
      }
    });
  }

  /**
   * Abonnement au changement du champ de la formule
   */
  public subscribeToFormulaChanges(index: number): void {
    const control = this.formulasArray.at(index);
    const subscription = control.valueChanges.subscribe(formula => {
      console.log('Formula value changed:', { index, formula });
      // S'assure que la validation est exécutée dans la zone Angular
      this.ngZone.run(() => {
        this.validateAndRenderFormula(formula, index);
      });
    });

    this.formulaSubscriptions.push(subscription);
  }

  updateDemarcheTexte() {
    if (this.question) {
      this.question.demarche = this.editorContent;
    }
  }
  /**
   * Méthode appelée par le composant parent pour ajouter la formule du clavier à la liste des fomrules des solutions
   * @param index
   */
  public ajoutKatexFormule(index: number) {
    const element = document.getElementById('solution-' + index) as HTMLInputElement;
    if (element) {
      const formula = element.value;
      this.formulasArray.at(index).setValue(formula);
    }
  }

  onEditorContentChangeDemarche(content: string) {
    this.editorContent = content;
    this.updateDemarcheTexte();
  }


  /**
   * Mise à jour plus agressive de la validité
   */
  private updateQuestionValidity(): void {
    if (!this.question) return;

    const isValid = this.checkFormulasValidity();
    this.question['isValid'] = isValid;
    this.hasInvalidFormulas = !isValid;

    // Force le rendu de toutes les formules valides
    this.formulasArray.controls.forEach((control, index) => {
      const formula = control.value;
      if (formula && !this.formuleErreur[index]) {
        const element = document.getElementById(`renderedFormula-${index}`);
        if (element) {
          try {
            katex.render(formula, element, {
              throwOnError: false,
              displayMode: true
            });
          } catch (error) {
            console.error('Render error during validity update:', error);
          }
        }
      }
    });
  }

  /**
   * Valide et met à jour l'état de toutes les formules
   */
  private validateFormula(formula: string, index: number): boolean {
    if (!formula) {
      this.formuleErreur[index] = 'Veuillez entrer une expression LaTeX.';
      return false;
    }

    const validationResult = this.latexValidationService.validateAndRenderLatex(formula);
    if (!validationResult.isValid) {
      this.formuleErreur[index] = validationResult.error || 'Expression LaTeX invalide';
      return false;
    }

    try {
      const element = document.getElementById(`renderedFormula-${index}`);
      if (element) {
        katex.render(formula, element, {
          throwOnError: false,
          displayMode: true
        });
      }
      return true;
    } catch (error) {
      console.error('Render error:', error);
      this.formuleErreur[index] = 'Erreur de rendu LaTeX';
      return false;
    }
  }

  /**
   * Validates all formulas and updates the validation state
   * @returns boolean indicating if all formulas are valid
   */
  validateAllFormulas(): boolean {
    this.hasInvalidFormulas = false;

    if (this.formulasArray.length === 0) {
      this.hasInvalidFormulas = true;
      return false;
    }

    for (let i = 0; i < this.formulasArray.length; i++) {
      const formula = this.formulasArray.at(i).value;

      if (!formula) {
        this.formuleErreur[i] = 'Veuillez entrer une expression LaTeX.';
        this.hasInvalidFormulas = true;
        this.clearRenderedFormula(i);
        continue;
      }

      const validationResult = this.latexValidationService.validateAndRenderLatex(formula);

      if (!validationResult.isValid) {
        this.formuleErreur[i] = validationResult.error || 'Expression LaTeX invalide';
        this.hasInvalidFormulas = true;
        this.clearRenderedFormula(i);
        continue;
      }

      try {
        const element = document.getElementById(`renderedFormula-${i}`);
        if (element) {
          katex.render(formula, element, {
            throwOnError: false,
            displayMode: true
          });
          this.formuleErreur[i] = '';
          this.renderedFormulas[i] = validationResult.renderedFormula;
        }
      } catch (error) {
        console.debug('Render error:', error);
        this.formuleErreur[i] = 'Erreur de rendu LaTeX';
        this.hasInvalidFormulas = true;
        this.clearRenderedFormula(i);
      }
    }

    return !this.hasInvalidFormulas;
  }

  /**
 * Valide et affiche la formule
 */
  private validateAndRenderFormula(formula: string, index: number): void {
    console.log('Validating formula:', { index, formula });

    if (!formula) {
      this.formuleErreur[index] = 'Veuillez entrer une expression LaTeX.';
      this.clearRenderedFormula(index);
      this.updateQuestionValidity();
      return;
    }

    // Valide la formule
    const validationResult = this.latexValidationService.validateAndRenderLatex(formula);

    if (!validationResult.isValid) {
      this.formuleErreur[index] = validationResult.error || 'Expression LaTeX invalide';
      this.clearRenderedFormula(index);
      this.updateQuestionValidity();
      return;
    }

    try {
      // Tente le rendu
      const element = document.getElementById(`renderedFormula-${index}`);
      if (element) {
        katex.render(formula, element, {
          throwOnError: false,
          displayMode: true
        });

        // Si le rendu réussit, met à jour l'état
        this.formuleErreur[index] = '';
        this.renderedFormulas[index] = validationResult.renderedFormula;

        // Met à jour la réponse si nécessaire
        if (this.reponse) {
          this.reponse.valeur = formula;
          this.updateReponse();
        }

        console.log('Formula rendered successfully:', { index, formula });
      }
    } catch (error) {
      console.error('Render error:', error);
      this.formuleErreur[index] = 'Erreur de rendu LaTeX';
      this.clearRenderedFormula(index);
    }

    // Met à jour la validité de la question
    this.updateQuestionValidity();
  }



  /**
   * Méthode pour effacer le rendu de la formule
   * @param index
   */
  private clearRenderedFormula(index: number): void {
    const element = document.getElementById(`renderedFormula-${index}`);
    if (element) {
      element.innerHTML = '';
    }
    this.renderedFormulas[index] = '';
  }

  /**
   * Méthode pour arrondir
   * @param value
   * @param decimalPlaces
   * @returns
   */
  roundToDecimal(value: number, decimalPlaces: number): number {
    if (decimalPlaces < 0) return Math.round(value);
    const factor = Math.pow(10, decimalPlaces);
    return Math.round(value * factor) / factor;
  }

  onDemarcheResolutionChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.activeDemarcheResolution = target.checked;
  }

  /**
   * Méthode pour ajouter une formule
   */
  ajouterFormule(): void {
    const newIndex = this.formulasArray.length;
    this.formulasArray.push(this.fb.control(''));
    this.renderedFormulas.push('');
    this.subscribeToFormulaChanges(newIndex);
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour retirer une formule
   */
  retirerFormule(index: number): void {
    if (this.formulaSubscriptions[index]) {
      this.formulaSubscriptions[index].unsubscribe();
      this.formulaSubscriptions.splice(index, 1);
    }
    this.formulasArray.removeAt(index);
    this.renderedFormulas.splice(index, 1);
    this.formuleErreur.splice(index, 1);
    this.updateQuestionValidity();
  }

 /**
 * Méthode pour créer et ajouter un objet reponse et l'ajouter
 * à la liste reponses de la question
 * @returns void
 */
  setNouvelleReponse(): void {
    if (!this.question.reponses[0]) {
      let nouv_rep_id = 1;
      if (this.question?.reponses !== null || this.question?.reponses !== undefined) {
        nouv_rep_id = this.question.reponses?.[this.question.reponses?.length - 1]?.id
      }

      this.reponse = {
        $type: TypeReponse.Numerique,
        id: nouv_rep_id,
        valeur: '',
        margeErreur: 0,
        chiffreApresVirgule: 0,
      }

      this.question.reponses.push(this.reponse)
    } else {
      this.reponse = this.question.reponses[0]
      this.form.get('chiffreApresVirgule')?.setValue(this.reponse?.chiffreApresVirgule);
      this.form.get('margeErreur')?.setValue(this.reponse?.margeErreur);
      if (this.reponse?.valeur !== '') {
        const formulasArray = this.form.get('formulas') as FormArray;
        formulasArray.push(this.fb.control(this.reponse?.valeur));
      }
    }
  }

  /**
   * Met à jour la réponse
   */
  updateReponse(): void {
    if (this.reponse == null) {
      return;
    }

    this.ngZone.run(() => {
      const index = this.question.reponses.findIndex(
        (el: { id: number | undefined }) => el.id === this.reponse?.id
      );

      if (index == -1) {
        this.question.reponses.push(this.reponse);
      } else {
        this.question.reponses.splice(index, 1, this.reponse);
      }

      this.updateQuestionValidity();
    });
  }


  /**
   * Méthode pour mettre à jour la formule lorsqu'elle est modifiée par le clavier LaTeX
   */
  updateMath(index: number): void {
    if (this.reponse == null) {
      return;
    }

    const formula = this.formulasArray.at(index).value;
    try {
      const element = document.getElementById(`renderedFormula-${index}`);
      if (element) {
        katex.render(formula, element, {
          throwOnError: false,
          displayMode: true
        });
        this.formuleErreur[index] = '';

        // Update response and form data
        this.reponse.valeur = formula;
        this.updateReponse();

        console.log('Formula updated from keyboard:', {
          index,
          formula,
          currentSolutionId: this.currentSolutionId
        });
      }
    } catch (error) {
      console.debug('Render error:', error);
      this.formuleErreur[index] = 'Erreur de rendu LaTeX';
      this.clearRenderedFormula(index);
    }
  }



  /**
   * Met à jour la valeur d'une formule spécifique
   */
  setFormulaValue(formula: string): void {
    if (!this.currentSolutionId) return;

    const match = this.currentSolutionId.match(/solution-(\d+)/);
    if (!match) return;

    const index = parseInt(match[1]);
    if (index >= 0 && index < this.formulasArray.length) {
      // Mise à jour de la valeur du contrôle
      this.formulasArray.at(index).setValue(formula);

      // Validation et rendu de la nouvelle formule
      this.validateAndRenderFormula(formula, index);

      console.log('Formula value set:', {
        index,
        formula,
        currentSolutionId: this.currentSolutionId
      });
    }
  }



  /**
   * Méthode pour avoir la liste de formules
   */
  get formulasArray(): FormArray {
    return this.form.get('formulas') as FormArray;
  }


  /**
 * Validation lors du blur (et maintenant utilisé pour la validation manuelle)
 */
  onFormuleBlur(index: number): void {
    const formula = this.formulasArray.at(index).value;

    // Valide la formule
    const validationResult = this.latexValidationService.validateAndRenderLatex(formula);

    if (!validationResult.isValid) {
      this.formuleErreur[index] = validationResult.error || 'Expression LaTeX invalide';
      this.clearRenderedFormula(index);
    } else {
      this.formuleErreur[index] = '';
      this.renderedFormulas[index] = validationResult.renderedFormula;

      // Applique le rendu
      const element = document.getElementById(`renderedFormula-${index}`);
      if (element) {
        try {
          katex.render(formula, element, {
            throwOnError: false,
            displayMode: true
          });
        } catch (error) {
          console.error('Render error:', error);
          this.formuleErreur[index] = 'Erreur de rendu LaTeX';
          this.clearRenderedFormula(index);
        }
      }
    }

    // Met à jour l'état de validité
    this.updateQuestionValidity();
  }



  // Render la formule
  renderFormula(formula: string): string {
    //return this.latexValidationService.renderFormula(formula);
    return katex.renderToString(formula);
  }

  // Method to check if the form is valid for submission
  isValidForSubmission(): boolean {
    return (
      this.form.valid &&
      this.formulasArray.length > 0 &&
      !this.hasInvalidFormulas &&
      this.validateAllFormulas()
    );
  }

  /**
   * Vérifie la validité de toutes les formules
   */
  private checkFormulasValidity(): boolean {
    // Vérifie si nous avons des formules
    if (this.formulasArray.length === 0) {
      return false;
    }

    // Vérifie chaque formule
    for (let i = 0; i < this.formulasArray.length; i++) {
      const formula = this.formulasArray.at(i).value;

      // Si la formule est vide ou a une erreur
      if (!formula || this.formuleErreur[i]) {
        return false;
      }

      // Valide la formule avec le service
      const validationResult = this.latexValidationService.validateAndRenderLatex(formula);
      if (!validationResult.isValid) {
        return false;
      }
    }

    return true;
  }

  /**
   * 
   * @param index
   * @returns
   */
  getFormuleControl(index: number): FormControl {
    return this.formulasArray.at(index) as FormControl;
  }

  /**
   * Méthode pour cibler l'output du clavier Katex
   */
  setWhereIsRTB_solution(id?: string): void {
    const element = document.getElementById("whereIsRTB");
    if (element) {
      element.innerHTML = "" + id;
      this.currentSolutionId = id || null; // Stocke l'ID pour une utilisation ultérieure
      const invisibleModalButton = document.getElementById("InvisibleButton");
      if (invisibleModalButton) {
        invisibleModalButton.click();
      }
    }
  }

  /**
  * Gère la réception d'une formule du clavier LaTeX
  */
  onFormuleKatexReceived(event: string[]): void {
    if (!event || event.length !== 2) return;

    const [formula, targetId] = event;
    const match = targetId.match(/solution-(\d+)/);
    if (!match) return;

    const index = parseInt(match[1]);
    if (index < 0 || index >= this.formulasArray.length) return;

    // Trouve l'élément input
    const inputElement = document.getElementById(targetId) as HTMLInputElement;
    if (inputElement) {
      // Met à jour la valeur de l'input
      inputElement.value = formula;

      // Crée et déclenche les événements nécessaires
      const events = ['input', 'change', 'blur'];
      events.forEach(eventName => {
        const evt = new Event(eventName, { bubbles: true });
        inputElement.dispatchEvent(evt);
      });
    }

    // Met à jour le form control
    this.formulasArray.at(index).setValue(formula);

    // Force la validation manuellement
    this.onFormuleBlur(index);

    // S'assure que tout est à jour
    if (this.reponse) {
      this.reponse.valeur = formula;
      this.updateReponse();
    }
  }



  loadUnites(): void {
    const sub = this.constantesUnitesService.getUnites().subscribe(data => {
      this.unites = data;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Méthode pour le désabonnement des observables
   */
  ngOnDestroy() {
    this.currentSolutionId = null;

    //
    if (this.reponse?.variable) {
      this.variableNumeriqueService.removeVariable(this.reponse?.variable);
    }

    if (this.subscriptions.length > 0) {
      this.subscriptions.forEach(sub => {
        sub.unsubscribe();
      })
    }
  }
}
