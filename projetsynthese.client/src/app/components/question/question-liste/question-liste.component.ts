import { Component, Input, SimpleChanges} from '@angular/core';
import { Question, TypeQuestion } from '../../../models/question/question';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { avoirLettreFromNumero } from '../../../utils/utils'
import { Variable } from '../../../models/variable';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';
import { Exercice } from '../../../models/exercice';


@Component({
  selector: 'app-question-liste',
  templateUrl: './question-liste.component.html',
  styleUrls: ['./question-liste.component.css']
})

export class QuestionListeComponent {
  @Input() activiteId: number | undefined;
  @Input() questions: Question[] | undefined;
  @Input() exerciceSelectionner: Exercice | undefined;
  @Input() exerciceInstance: ExerciceInstance | undefined;
  @Input() exercice_variables: Variable[] = [];
  @Input() apercu: boolean | null = null;
  @Input() isDateEcheanceInPast: boolean = false;

  TypeQuestion = TypeQuestion;
  isCollapsed: Record<number, boolean> = {};
  variablesFromExercice: Record<string, string> = {};

  updatedQuestions: Question[] = []; // List des questions pour l'affichage

  constructor(private katexVariableRenderService: KatexVariableRenderService) { }


  toggleCollapse(index: number) {
    this.isCollapsed[index] = !this.isCollapsed[index];
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    // Reset le collapsed quand les questions changent
    if (changes['questions'] ||
        changes['exerciceInstance'] ||
        changes['exerciceSelectionner']
    ) {
      this.questions?.forEach((_, index) => {
        this.isCollapsed[index] = false;
      });
      await this.loadVariables();
      this.updateQuestions();
    }
  }
    
  doesTypeQuestionExiste(question: Question): boolean {
    return [
      TypeQuestion.Deroulante,
      TypeQuestion.Troue,
      TypeQuestion.Numerique,
      TypeQuestion.Choix
    ].includes(question.$type);
  }

  getLettre(numero: number): string {
    return avoirLettreFromNumero(numero);
  }

  /**
 * extraire les variables de exercice et exerciceinstance
 */
  private async loadVariables(): Promise<void> {
    if (this.exerciceInstance && this.exerciceSelectionner) {
      this.variablesFromExercice = {
        ...this.katexVariableRenderService.extractVariablesFromExerciceInstanceWithNames(
          this.exerciceInstance,
          this.exerciceSelectionner
        )
      };
    } else {
      this.variablesFromExercice = {};
    }
  }

  private updateQuestions(): void {
    this.questions?.forEach((question) => {
      question.enonceAffichage = this.katexVariableRenderService.render(
        question.enonce,
        this.variablesFromExercice
      );
    });
  }
}
