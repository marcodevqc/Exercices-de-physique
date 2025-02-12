import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Question, TypeQuestion } from '../../../models/question/question';
import { ActivatedRoute, Router } from '@angular/router';
import { Indice } from '../../../models/indice';
import { QuestionNumeriqueComponent } from '../question-numerique/question-numerique.component';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import katex from 'katex';
import { ToastService } from '../../../services/toast/toast.service';
import * as bootstrap from 'bootstrap';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-ajout-question-carte',
  templateUrl: './ajout-question-carte.component.html',
  styleUrl: './ajout-question-carte.component.css'
})
export class AjoutQuestionCarteComponent implements OnInit, OnDestroy {
  @ViewChild(QuestionNumeriqueComponent) questionNumeriqueComponentEnfant!: QuestionNumeriqueComponent;

  @Input() liste_ajout_question: Question[] = [];
  @Input() question: any | null = null;
  @Input() i: number | null = null;

  editorContent = '';
  formuleKatex?: string;
  indiceContent = '';

  isIndiceFormVisible = false;

  // Nouvelle indice inputs
  newIndiceText = '';
  newIndiceEssais = 1;
  errorMessage = '';

  TypeQuestion = TypeQuestion;
  selectedType = '';

  selectedIndice: any;
  private modalRef: bootstrap.Modal | null = null;
  indiceASupprimer: Indice | null = null;
  indexIndiceASupprimer: number | null = null;
  renderedEnonce: SafeHtml = ''; //pour l'affichage de l'enoncer

  questionTypeError: string | null = null;
  questionEnonceError: string | null = null;
  isHeader = false;

  abonnementRoute: Subscription | null = null;
  modeClone: boolean | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    // Initialiser les tooltips du formulaire
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });

    const modeModifier = this.router.url.includes('modifier');

    this.abonnementRoute = this.route.queryParamMap.subscribe(params => {
      const cloneId = params.get('clone');
      if (cloneId) {
        this.modeClone = true;
      }
    });

    if (this.question) {
      this.question.enonce = this.question.enonce || 'Nouvelle question';
      this.renderedEnonce = this.question.enonce;

      // Initialiser le mode modifier
      if (modeModifier) {
        if (this.question.enonce != 'Nouvelle question') {
          this.editorContent = this.question.enonce;
        }
        this.selectedType = this.question.$type;
      }

      // Initialiser le mode clone
      if (this.modeClone) {
        if (this.question.enonce != 'Nouvelle question') {
          this.editorContent = this.question.enonce;
        }
        this.selectedType = this.question.$type;
      }

      if (!this.question.indices) {
        this.question.indices = [];
      }
    }

    this.validerQuestion();
  }

  openModal(indice: any) {
    this.selectedIndice = indice;
  }

  validerQuestion() {
    this.questionTypeError = null;
    this.questionEnonceError = null;
    let isValid = true;

    if (this.editorContent == null || this.editorContent.length <= 0) {
      this.questionEnonceError = "L'énoncer de la question ne doit pas être vide.";
      isValid = false;
    }

    if (this.selectedType.length <= 0) {
      this.questionTypeError = 'Veuillez choisir un type de question.';
      isValid = false;
    }

    this.question.isValid = isValid;
  }

  /**
   * Méthode pour afficher le formulaire d'ajout d'indice
   */
  toggleIndiceForm(): void {
    this.isIndiceFormVisible = !this.isIndiceFormVisible;
  }

  /**
 * Gère les changements de contenu dans le rich text box des indices
 * @param contenu Le nouveau contenu du rich text box
 */
  onIndiceContentChange(contenu: string): void {
    this.indiceContent = contenu;
  }

  /**
 * Ajoute un nouvel indice en préservant les images et le formatage
 */
  addIndice(): void {
    this.errorMessage = '';

    if (!this.indiceContent || this.newIndiceEssais <= 0) {
      this.errorMessage = 'Veuillez fournir un texte pour l\'indice et un nombre d\'essais supérieur à 0.';
      return;
    }

    // Nettoie et préserve le contenu HTML avec les images
    const contenuSanitize = this.sanitizeContent(this.indiceContent);

    const newIndice = {
      indiceText: contenuSanitize,
      essaies: this.newIndiceEssais
    };

    if (!this.question.indices) {
      this.question.indices = [];
    }

    this.question.indices.push(newIndice);

    // Réinitialisation des champs
    this.indiceContent = '';
    this.newIndiceEssais = 1;
  }


  /**
   * Ouvre le modal de suppression d'un indice
   * @param indice
   * @param index
   */
  ouvrirModalSuppression(indice: Indice, index: number): void {
    this.indiceASupprimer = indice;
    this.indexIndiceASupprimer = index;
    const modalElement = document.getElementById('modalSuppression_' + this.question.id);
    if (modalElement) {
      this.modalRef = new bootstrap.Modal(modalElement);
      this.modalRef.show();
    } else {
      this.toastService.show('Erreur lors de l\'ouverture du modal', 'error');
    }
  }


  /**
   * Confirme la suppression d'un indice
   */
  confirmerSuppressionIndice(): void {
    if (this.indiceASupprimer && this.indexIndiceASupprimer !== null && this.question) {
      // Supprimer l'indice directement du tableau des indices de la question
      const index = this.question.indices.findIndex((indice: Indice) =>
        indice.indiceText === this.indiceASupprimer?.indiceText &&
        indice.essaies === this.indiceASupprimer?.essaies
      );

      if (index !== -1) {
        this.question.indices.splice(index, 1);
        this.toastService.show('Indice supprimé avec succès', 'success');
      } else {
        this.toastService.show('Erreur lors de la suppression de l\'indice', 'error');
      }

      // Fermer le modal
      if (this.modalRef) {
        this.modalRef.hide();
      }

      // Réinitialiser les variables
      this.indiceASupprimer = null;
      this.indexIndiceASupprimer = null;
    }
  }

  /**
   * Supprime un indice d'une question
   * @param indice
   */
  removeIndice(indice: Indice): void {
    if (!this.question || !this.question.indices) {
      this.toastService.show('Erreur: Question ou indices non définis', 'error');
      return;
    }

    const index = this.question.indices.findIndex((i: Indice) =>
      i.indiceText === indice.indiceText &&
      i.essaies === indice.essaies
    );

    if (index !== -1) {
      this.question.indices.splice(index, 1);
      this.toastService.show('Indice supprimé avec succès', 'success');
    } else {
      this.toastService.show('Erreur: Indice non trouvé', 'error');
    }
  }

  /**
   * Méthode pour changer le type de la réponse
   * @param nouvType
   */
  onQuestionTypeChange(): void {
    if (this.question != null) {

      // Vérifier si le type question Troue n'a pas été implémenter
      if (this.question.reponseText != undefined) {
        // Sinon retirer reponseText de l'objet Question
        delete this.question.reponseText
      }

      // Définie le type de la question
      this.question.$type = this.selectedType;

      switch (this.selectedType) {
        case TypeQuestion.Numerique:
          Object.assign(this.question, { reponses: [] });
          break;

        case TypeQuestion.Deroulante:
          Object.assign(this.question, { reponses: [] });
          break;

        case TypeQuestion.Troue:
          Object.assign(this.question, { reponses: [], reponseTexte: '' });
          break;

        case TypeQuestion.Choix:
          Object.assign(this.question, { reponses: [] });
          break;

        default:
          // Type inconnu
          break;
      }

      this.validerQuestion();
    }
  }

  /**
 * Méthode pour retirer une question
 */
  retirerQuestion(): void {
    if (this.i != null && this.liste_ajout_question && this.i >= 0 && this.i < this.liste_ajout_question.length) {
      this.liste_ajout_question.splice(this.i, 1);
      this.toastService.show('Question supprimé', 'success');
    }
  }

  /**
   * Méthode pour changer l'énoncé de la question
   * @param value
   * @returns
   */
  setQuestionEnonce(value: string) {
    if (this.question == null) {
      return
    }

    const sanitizedContent = this.sanitizeContent(value);
    if (sanitizedContent.length <= 0) {
      this.renderedEnonce = 'Nouvelle question';
      this.question.enonce = sanitizedContent;
    } else {
      this.question.enonce = sanitizedContent;
      this.renderedEnonce = this.getSanitizedRenderedEnonce(sanitizedContent);
    }
    this.validerQuestion();
  }

  /**
   * Méthode pour changer le texte d'un indice en gérant le contenu enrichi et les formules LaTeX
   * @param value Le contenu du rich text box
   * @returns void
   */
  setIndiceText(value: string): void {
    // Vérification que la question existe
    if (this.question == null) {
      return;
    }

    // Nettoyer le contenu HTML
    const contenuSanitize = this.sanitizeContent(value);

    // Stocker le contenu dans la variable indiceContent
    this.indiceContent = contenuSanitize;

    // Si nous avons un indice sélectionné, mettre à jour son texte
    if (this.selectedIndice) {
      this.selectedIndice.indiceText = contenuSanitize;
    } else {
      // Si aucun indice n'est sélectionné, stocker le texte pour un nouvel indice
      this.newIndiceText = contenuSanitize;
    }

    // Appliquer le rendu LaTeX
    const contenuRendu = this.getSanitizedRenderedEnonce(contenuSanitize);

    // Si nous avons un indice sélectionné, mettre à jour son rendu
    if (this.selectedIndice) {
      const indiceElement = document.querySelector(`#indice-${this.selectedIndice.id}`);
      if (indiceElement) {
        // Conversion sécurisée du SafeHtml en string pour l'innerHTML
        // Le type SafeHtml est déjà sécurisé par Angular, donc nous pouvons utiliser toString()
        indiceElement.innerHTML = (contenuRendu as any).toString();
      }
    }
  }

  /**
   * Sanitize le contenu HTML en préservant les images et la structure
   * @param content Le contenu à nettoyer
   * @returns Le contenu nettoyé avec les balises HTML nécessaires
   */
  sanitizeContent(content: string): string {
    if (!content) return '';

    // Pour l'énoncé vide, retourne "Nouvelle question"
    if (this.question && content === this.question.enonce && (content === '' || content === '<br>')) {
      return 'Nouvelle question';
    }

    // Crée un élément div temporaire pour parser le HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;

    // Traite les balises img pour s'assurer qu'elles ont les bonnes classes et styles
    const images = tempDiv.getElementsByTagName('img');
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      img.className = 'img-fluid'; // Ajoute la classe Bootstrap pour la responsivité
      img.style.maxWidth = '200px'; // Limite la taille de l'image
    }

    // Traite les listes pour une meilleure présentation
    const lists = tempDiv.getElementsByTagName('ol');
    for (let i = 0; i < lists.length; i++) {
      const list = lists[i];
      list.className = 'list-styled mt-2 mb-2'; // Ajoute des classes Bootstrap pour le style
    }

    return tempDiv.innerHTML;
  }

  /**
   * Méthode qui retourne un SafeHtml avec les images et formules LaTeX rendues
   * @param contenu Le contenu à rendre
   * @returns SafeHtml avec les images et formules rendues
   */
  getSanitizedRenderedContent(contenu: string): SafeHtml {
    // Rend d'abord les formules LaTeX
    const renderedContent = contenu.replace(/\{\$\$\s*\{(.+?)\}\s*\$\$\}/g, (match, latexCode) => {
      try {
        return katex.renderToString(latexCode, {
          throwOnError: false,
          displayMode: false
        });
      } catch (error) {
        console.error('Erreur de rendu KaTeX:', error);
        return `<span class="text-danger">Formule LaTeX invalide: ${latexCode}</span>`;
      }
    });

    // Retourne le contenu sécurisé avec les images et formules
    return this.sanitizer.bypassSecurityTrustHtml(renderedContent);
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
   * Méthode pour changer le html
   * @param id
   */
  setWhereIsRTB_question(id?: string): void {
    const element = document.getElementById("whereIsRTB");
    if (element) {
      element.innerHTML = "" + id;
      const invisibleModalButton = document.getElementById("InvisibleButton");
      if (invisibleModalButton) { invisibleModalButton.click(); }
    }
  }

  /**
   * Méthode appeler par exercice-form pour appeler la méthode updateMath de question-numerique
   * pour updater la solution à l'ajout d'une formule par le clavier latex
   * @returns
   */
  appelerUpdateMath(index: number) {
    this.questionNumeriqueComponentEnfant.updateMath(index);
    this.questionNumeriqueComponentEnfant.ajoutKatexFormule(index);
  }

  /**
   * Méthode pour nettoyer l'énoncé de la question
   * @param enonce
   * @returns
   */
  getSanitizedRenderedEnonce(enonce: string): SafeHtml {
  // Render and sanitize the content
    const renderedEnonce = enonce.replace(/\{\$\$\s*\{(.+?)\}\s*\$\$\}/g, (match, latexCode) => {
      try {
        return katex.renderToString(latexCode, {
          throwOnError: false,
          displayMode: false // Inline rendering
        });
      } catch (error) {
        console.error('KaTeX rendering error:', error);
        return `<span class="text-danger">Invalid LaTeX: ${latexCode}</span>`;
      }
    });
    return this.sanitizer.bypassSecurityTrustHtml(renderedEnonce);
  }

  /**
   * Méthode pour cibler l'output du clavier Katex
   * @param id Id de la cible
   */
  setWhereIsRTB_indice(id?: string): void {
    const element = document.getElementById("whereIsRTB");
    if (element) {
      element.innerHTML = "" + id;
      const invisibleModalButton = document.getElementById("InvisibleButton");
      if (invisibleModalButton) { invisibleModalButton.click(); }
    }
  }

  /**
   * Méthode qui s'occupe de transformer un numéro a son équivalent de en lettre
   * @param numero Numéro a trasfromer en lettre
   * @returns Équivalant en lettre du numéro
   */
  numeroEnLettre(numero: number): string {
    if (numero < 0) {
      throw new Error("Le numéro doit être un entier positif.");
    }

    let resultat = '';
    while (numero >= 0) {
      const reste = numero % 26;
      resultat = String.fromCharCode(97 + reste) + resultat;
      numero = Math.floor(numero / 26) - 1;
    }
    return resultat;
  }

  /**
   * Méthode pour le désabonnement des observables
   * @returns
   */
  ngOnDestroy() {
    if (!this.abonnementRoute) {
      return
    }
    this.abonnementRoute.unsubscribe()
  }
}
