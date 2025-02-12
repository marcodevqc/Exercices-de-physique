import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Question } from '../../../models/question/question';

import { avoirLettreFromNumero } from '../../../utils/utils'
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-question-carte-ajout-question',
  templateUrl: './question-carte-ajout-question.component.html',
  styleUrl: './question-carte-ajout-question.component.css'
})
export class QuestionCarteAjoutQuestionComponent implements OnInit, OnChanges {
  @Input() key!: any;
  @Input() question!: Question;
  @Input() numero!: number;
  @Input() dictVariables: Record<string, string> = {};

  constructor(
    private katexVariableRenderService: KatexVariableRenderService
  ) { }


  ngOnInit(): void {
    this.renderQuestionEnonce();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['question'] || changes['dictVariables']) {
      this.renderQuestionEnonce();
    }
  }

  /**
   * Méthode pour générer l'énoncé rendu avec variables et KaTeX.
   */
  private renderQuestionEnonce(): void {
    if (!this.question || !this.question.enonce) return;

    this.question.enonceAffichage = this.katexVariableRenderService.render(this.question.enonce, this.dictVariables);
  }

  /**
   * Méthode qui s'occupe d'appeler une autre méthode qui retourne une ou des lettre selon le numero envoyé en parametres
   * @param numero Numero correspondante a la lettre dans la tableau ASCII
   * @returns Lettre ou lettres correspondantes au numero envoyé
   */
  getLettre(numero: number): string {
    return avoirLettreFromNumero(numero);
  }
}
