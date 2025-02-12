import { Component, ElementRef, ViewChild, Input, OnInit } from '@angular/core';
import { QuestionTroue } from '../../../models/question/question-troue';
import { ReponseTroue } from '../../../models/reponse/reponse-troue';
import { TypeReponse } from '../../../models/reponse/reponse';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-question-texte-troue',
  templateUrl: './add-question-texte-troue.component.html',
  styleUrl: './add-question-texte-troue.component.css'
})
export class AddQuestionTexteTroueComponent implements OnInit {
  @Input() question: any | null = null; 

  // Liste des choix de réponse
  choices: ReponseTroue[] = [];
  reponse: ReponseTroue | null = null;

  modeModifier: boolean | null = null;
  form: FormGroup;
  errors: { [key: number]: string[] } = {};
  editorContentError: string | null = null;

  public editorContent = '';

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      choix_reponse: this.fb.array([])
    });
  }

  ngOnInit(): void {
    if (this.question) {
      this.editorContent = this.question?.reponseTexte
      if (this.editorContent == '') {
        this.editorContentError = 'Le contenu ne peut pas être vide';
        this.question.isValid = false;
      }
    }
  };

  /**
   * Méthode pour valider les réponses troué
   * @param index
   * @param value
   */
  validerReponse(index: number, value: string) {
    if (!this.errors[index]) {
      this.errors[index] = [];
    }

    this.errors[index] = []

    if (!value || value.length <= 0) {
      this.errors[index].push('La réponse ne doit pas être vide.');
    }

    this.updateQuestionValidity();
  }

  /**
 * Méthode pour modifier si la question est valide ou pas
 * @returns
 */
  updateQuestionValidity() {
    if (!this.question) return;

    this.editorContentError = null

    if (!this.editorContent) {
      this.editorContentError = 'Le contenu ne peut pas être vide';
      this.question.isValid = false;
      return
    }

    if (this.question.reponses.length === 0) {
      this.editorContentError = 'Veuillez ajouter au moins une réponse troué.'
      this.question.isValid = false;
      return;
    }

    // Verifier si une réponse n'est pas vide
    const aucunChoixVide = this.question.reponses.every((choice: any) =>
      choice.valeur && choice.valeur.length != 0
    );

    this.question.isValid = aucunChoixVide;
  }

  /**
   * Méthode pour ajouter et set une nouvelle réponse troué
   */
  addReponseTroue() {
    let reponsePosition = 0;
    let nouv_rep_id = 1;

    if (this.question?.reponses.length > 0) {
      // avoir la position du dernier objet pour incrémenter
      reponsePosition = this.question.reponses[this.question.reponses.length - 1].positionTexte + 1
      nouv_rep_id = this.question.reponses[this.question.reponses.length - 1].id + 1
    }
    // creer un nouveau objet reponse
    const nouvReponse = {
      $type: TypeReponse.Troue,
      id: nouv_rep_id,
      valeur: '',
      positionTexte: reponsePosition
    }
    this.question?.reponses.push(nouvReponse);

    // Ajouter la position au reponseTexte
    if (this.question) {
      // Use || '' to handle potential undefined
      const currentTexte = this.sanitizeContent(this.editorContent) || '';

      // Modify the text
      this.editorContent = `<p>${currentTexte}{${reponsePosition}}</p>`;
      this.updateReponseTexte();
    }

    this.validerReponse(this.question.reponses.indexOf(nouvReponse), nouvReponse.valeur);
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour modifier les texte de la réponse
   */
  updateReponseTexte() {
    if (this.question) {
      if (!this.editorContent) {
        this.question.reponseTexte = '';
        return
      }
      this.question.reponseTexte = this.sanitizeContent(this.editorContent);
    }
  }

  /**
   * Méthode pour le changement du contenu du rich text box
   * @param content
   */
  onEditorContentChange(content: string) {
    this.editorContent = content;
    this.updateQuestionValidity();
    this.updateReponseTexte();
  }

  /**
   * Méthode pour retirer une réponse troué du texte de la question
   * @param index
   */
  supprimerReponseTroue(index: number) {
    const reponseSelect = this.question.reponses[index];
    const regex = new RegExp(`(.*?)\\{${reponseSelect.positionTexte}\\}(.*?)`, 'g');

    // retirer la position du texte
    this.editorContent = this.editorContent
      .replace(regex, '$1$2')
      .replace(/\s+/g, ' ')
      .trim();

    // retirer de la liste des reponses
    this.question.reponses.splice(index, 1);
    delete this.errors[index];
    this.updateQuestionValidity();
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
}
