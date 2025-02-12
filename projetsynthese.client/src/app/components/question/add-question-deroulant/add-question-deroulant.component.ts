import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ReponseDeroulante } from '../../../models/reponse/reponse-deroulante';
import { TypeReponse } from '../../../models/reponse/reponse';
import { Router } from '@angular/router';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

export interface GabaritReponseDeroulante {
  positionTexte: number,
  choix_combobox: ReponseDeroulante[]
}

@Component({
  selector: 'app-add-question-deroulant',
  templateUrl: './add-question-deroulant.component.html',
  styleUrl: './add-question-deroulant.component.css'
})
export class AddQuestionDeroulantComponent implements OnInit {
  @Input() question: any | null = null;

  // Liste des choix de réponse
  choices: ReponseDeroulante[] = [];
  reponse: ReponseDeroulante | null = null;
  liste_option_position: GabaritReponseDeroulante[] = [];
  optionChoisi: GabaritReponseDeroulante | null = null;
  form: FormGroup;
  choixReponseControl: FormControl;
  input_error: string | null = null;
  globalError: string | null = null;

  modeModifier: boolean | null = null;

  public editorContent = '';
  public editorContentError: string | null = null;
  public optionDeroulantError: string | null = null;

  constructor(private router: Router, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.choixReponseControl = new FormControl('', [Validators.required, Validators.minLength(1)])
    this.form = this.fb.group({
      choix_reponse: this.choixReponseControl
    });
  }
  
  ngOnInit(): void {
    const modeModifier = this.router.url.includes('modifier')
    if (modeModifier) {
      this.modeModifier = modeModifier;
    }

    if (this.question) {
      this.editorContent = this.question.reponseTexte
      if (this.editorContent == undefined || !this.editorContent || this.editorContent.length <= 0) {
        this.editorContentError = 'Le contenu ne peut pas être vide';
        this.question.isValid = false;
      }
      const groupedResponses = new Map<number, ReponseDeroulante[]>();
      this.question.reponses.forEach((reponse: ReponseDeroulante) => {
        if (!groupedResponses.has(reponse.positionTexte!)) {
          groupedResponses.set(reponse.positionTexte!, []);
        }
        groupedResponses.get(reponse.positionTexte!)?.push(reponse);
      });

      this.liste_option_position = Array.from(groupedResponses).map(([positionTexte, responses]) => ({
        positionTexte: positionTexte,
        choix_combobox: responses
      }));
    }
    this.cdr.detectChanges()
  }

  /**
   * Méthode pour valider si on peut annuler
   *  et fermer le modal pendant l'ajout de choix de réponses
   * @returns
   */
  canCancel(): boolean {  
    if (!this.optionChoisi?.choix_combobox || this.optionChoisi.choix_combobox.length === 0) {
      return true;
    }

    return this.canSaveChoices();
  }

  /**
   * Méthode pour valider si on peut sauvegarder le nouveau combobox ou non
   * @returns
   */
  canSaveChoices(): boolean {
    if (!this.optionChoisi?.choix_combobox.length) {
      if (this.globalError !== 'Veuillez ajouter au moins un choix de réponse') {
        this.updateErrorState('Veuillez ajouter au moins un choix de réponse');
      }
      return false;
    }

    const hasCorrectAnswer = this.optionChoisi.choix_combobox.some(choix => choix.isAnswer);
    if (!hasCorrectAnswer) {
      if (this.globalError !== 'Veuillez sélectionner au moins une bonne réponse') {
        this.updateErrorState('Veuillez sélectionner au moins une bonne réponse');
      }
      return false;
    }

    if (this.globalError !== null) {
      this.updateErrorState(null);
    }
    return true;
  }

  /**
   * Méthode pour ajouter un option pour set un nouveau combobox avec des choix
   * a une position choisie
   */
  addOptionDeroulante() {
    let reponsePosition = 0;

    if (this.liste_option_position.length > 0) {
      // avoir la position du dernier objet pour incrémenter
      reponsePosition = this.liste_option_position[this.liste_option_position.length - 1].positionTexte + 1
    }

    // Ajouter un option avec la position pour
    const nouvOption = {
      positionTexte: reponsePosition,
      choix_combobox: []
    }

    this.liste_option_position.push(nouvOption)

    // Ajouter la position au reponseTexte
    if (this.question) {
      const currentTexte = this.sanitizeContent(this.editorContent) || '';

      this.editorContent = `<p>${currentTexte}{${reponsePosition}}</p>`;
      this.updateReponseTexte();
    }

    if (!this.canSaveChoices()) {
      this.optionDeroulantError = 'Veuiller ajouter des choix de réponses.';
      this.question.isValid = false
    }


    if (this.editorContentError == 'Veuillez ajouter au moins un menu déroulant avec des choix de réponses.') {
      this.editorContentError = null
    }
  }

  /**
   * Méthode pour modifier le texte de la réponse
   */
  updateReponseTexte() {
    if (this.question) {
      this.question.reponseTexte = this.sanitizeContent(this.editorContent);
    }
  }

  /**
   * Méthode pour le changement du contenu de la réponse
   * @param content
   */
  onEditorContentChange(content: string) {
    this.editorContent = content;

    if (!this.editorContent) {
      this.editorContentError = 'Le contenu ne peut pas être vide';
      this.question.isValid = false;
    } else {
      if (this.liste_option_position.length <= 0) {
        this.editorContentError = 'Veuillez ajouter au moins un menu déroulant avec des choix de réponses.';
        this.question.isValid = false;
      } else {
        this.editorContentError = null;
        this.question.isValid = true;
      }
    }
    this.updateReponseTexte();
  }

  /**
   * Méthode pour retirer une réponse déroulante du texte de la question
   * @param index
   */
  supprimerOptionDeroulante(index: number) {
    const reponseSelect = this.liste_option_position[index];
    const regex = new RegExp(`(.*?)\\{${reponseSelect.positionTexte}\\}(.*?)`, 'g');

    // retirer la position du texte
    this.editorContent = this.editorContent
      .replace(regex, '$1$2')
      .replace(/\s+/g, ' ')
      .trim();

    this.updateReponseTexte();

    // retirer de la liste des reponses
    this.liste_option_position.splice(index, 1);

    // Afficher message d'erreur si la liste est vide
    if (this.liste_option_position.length <= 0) {
      this.editorContentError = 'Veuillez ajouter au moins un menu déroulant avec des choix de réponses.';
      this.question.isValid = false;
    }
  }

  /**
   * Méthode pour set les info nécessaire pour le modal
   * @param position
   */
  setInfoModal(position: number) {
    const selectedOption = this.liste_option_position.find(el => el.positionTexte === position);

    if (selectedOption) {
      this.optionChoisi = selectedOption;
    }
  }

  /**
   * Méthode pour ajouter un choix de réponse à un combobox select
   * @param position
   * @param nouvValeur
   */
  addChoixReponse(position?: number, nouvValeur?: string) {
    if (!nouvValeur || nouvValeur.trim().length === 0) {
      this.input_error = 'Les choix de réponses ne peuvent pas être vide';
      return;
    }

    this.input_error = null
    let nouv_rep_id = 1;

    if (this.question?.reponses.length > 0) {
      nouv_rep_id = this.question.reponses[this.question.reponses.length - 1].id + 1
    }

    const nouvReponse = {
      $type: TypeReponse.Deroulante,
      id: nouv_rep_id,
      valeur: nouvValeur!,
      positionTexte: position,
      isAnswer: false
    }

    this.liste_option_position.forEach(el => {
      if (el.positionTexte == position) {
        el.choix_combobox.push(nouvReponse)
        setTimeout(() => this.canSaveChoices())
      }
    })
  }

  /**
   * Méthode pour supprimer un choix de réponse pour un combobox select
   * @param index
   * @returns
   */
  supprimerChoixReponse(index: number) {
    if (this.optionChoisi == null) {
      return
    }
    this.optionChoisi.choix_combobox.splice(index, 1)
  }

  /**
   * Méthode pour sauvegarder les choix de réponses d'un combobox
   * et ajouter les réponses à la liste de reponses de la question
   * @returns
   */
  sauvegarderChoixReponseCombobox() {
    const canSave = this.canSaveChoices();
    if (!canSave) {
      return;
    }

    if (this.optionChoisi == null) {
      return
    }
    this.question.reponses = this.question.reponses.filter(
        (reponse: { positionTexte: number | undefined; }) => !this.optionChoisi!.choix_combobox.some(
        choix => choix.positionTexte === reponse.positionTexte
      )
    );

    this.question.reponses = [
      ...this.question.reponses,
      ...this.optionChoisi.choix_combobox
    ];

    this.question.isValid = true;
    this.optionChoisi = null
    this.updateErrorState(null);
    this.optionDeroulantError = null;
  }

  /**
 * Méthode pour sanitize le contenu du rich text box et retirer les tags html
 * @returns
 */
  sanitizeContent(content: string): string {
    if (!content) {
      return '';
    }
    content = content.replace(/<p>/g, '');
    content = content.replace(/<\/p>/g, '');
    return content;
  }

  /**
   * Méthode pour modifier l'objet pour les erreurs de validations
   * @param error
   */
  private updateErrorState(error: string | null) {
    setTimeout(() => {
      this.globalError = error;
      this.cdr.detectChanges();
    });
  }
}
