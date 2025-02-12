import { Component, Input, OnInit } from '@angular/core';
import { ReponseChoix } from '../../../models/reponse/reponse-choix';
import { TypeReponse } from '../../../models/reponse/reponse';
import { Router } from '@angular/router';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-question-choix-simple',
  templateUrl: './add-question-choix-simple.component.html',
  styleUrl: './add-question-choix-simple.component.css'
})
export class AddQuestionChoixSimpleComponent implements OnInit {
  @Input() question: any | null = null;

  // Liste des choix de réponse
  choices: ReponseChoix[] = [];
  reponse: ReponseChoix | null = null;

  modeModifier: boolean | null = null;
  form: FormGroup;
  errors: { [key: number]: string[] } = {};
  globalError: string | null = null;

  constructor(private router: Router, private fb: FormBuilder) {
    this.form = this.fb.group({
      choix: this.fb.array([])
    });
  }

  ngOnInit(): void {
    const modeModifier = this.router.url.includes('modifier')
    if (modeModifier) {
      this.modeModifier = modeModifier;
    }
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour valider le choix de réponse
   * @param index
   * @param value
   */
  validateChoice(index: number, value: string) {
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

    this.globalError = null;

    if (this.question.reponses.length === 0) {
      this.question.isValid = false;
      return;
    }

    // Verifier si une réponse n'est pas vide
    const aucunChoixVide = this.question.reponses.every((choice: any) =>
      choice.valeur && choice.valeur.length != 0
    );

     // Verifier si une reponse a ete selectionner
    const hasSelectedAnswer = this.question.reponses.some((choice: any) =>
      choice.isAnswer
    );

    if (!hasSelectedAnswer) {
      this.globalError = 'Veuillez sélectionner au moins une bonne réponse';
    }

    this.question.isValid = aucunChoixVide && hasSelectedAnswer;
  }

  /**
   * Méthode pour ajouter un choix de réponse
   */
  addChoice() {
    // set un identifiant temporaire a la reponse
    let nouv_rep_id = 1;
    if (this.question?.reponses.length > 0) {
      nouv_rep_id = this.question.reponses[this.question.reponses.length - 1].id + 1
    }
    // creer un nouvel objet reponse
    const nouvReponse = {
      $type: TypeReponse.Choix,
      id: nouv_rep_id,
      valeur: '',
      position: (this.question.reponses.length - 1) + 1,
      isAnswer: false
    }
    this.question.reponses.push(nouvReponse);
    this.validateChoice(this.question.reponses.indexOf(nouvReponse), nouvReponse.valeur);
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour supprimer un choix de réponse
   * @param index
   */
  removeChoice(index: number) {
    this.question.reponses.splice(index, 1);
    delete this.errors[index];
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour ajuster et handle le checkbox
   * @param index
   * @param newValue
   */
  handleCheckboxChange(index: number, newValue: boolean) {
    this.question.reponses[index].isAnswer = newValue;
    this.updateQuestionValidity();
  }

  /**
   * Méthode pour cibler l'output du clavier Katex
   * @param id Id de la cible
   */
  setWhereIsRTB_simple(id?: string): void {
    const element = document.getElementById("whereIsRTB");
    if (element) {
      element.innerHTML = "" + id;
      const invisibleModalButton = document.getElementById("InvisibleButton");
      if (invisibleModalButton) { invisibleModalButton.click(); }
    }
  }

  /**
   * 
   * Méthode sélectionner un fichier dans l'explorateur de fichier
   */
  onFileSelected(event: any, index: number): void {
    const file = event.target.files[0]; // Récupère le fichier sélectionné
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        // Stockez l'URL de l'image ou gérez l'image selon vos besoins
        this.question.reponses[index].imageUrl = e.target.result;
        this.question.reponses[index].valeur = "<img src=\"" + e.target.result + "\" />";
      };
      reader.readAsDataURL(file);
    }
  }
}
