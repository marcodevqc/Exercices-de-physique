import { Component, Input, OnInit } from '@angular/core';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { Exercice } from '../../../models/exercice';
import { ExerciceInstanceService } from '../../../services/exerciceInstance/exercice-instance.service';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';
import { Subscription } from 'rxjs';
import { Question } from '../../../models/question/question';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-apercu-modal',
  templateUrl: './apercu-modal.component.html',
  styleUrl: './apercu-modal.component.css'
})
export class ApercuModalComponent implements OnInit {
  @Input() exercice: Exercice | undefined;
  @Input() liste_questions: Question[] = [];
  safeHtmlContent?: SafeHtml;


  exerciceInstanceSelectionner: ExerciceInstance | undefined;
  exerciceSelectionner: Exercice | undefined;
  private subscription: Subscription[] = [];
  nouvelleInstance = false;

  constructor(
    private sanitizer: DomSanitizer,
    private exerciceInstanceService: ExerciceInstanceService,
    private katexVariableRenderService: KatexVariableRenderService
  ) { }

  ngOnInit(): void {
    this.exerciceSelectionner = this.exercice
    this.selectExercice()
  }

  // Génère les variables aléatoires et charge l'instance d'exercice
  selectExercice(): void {
    if (this.exercice) {
      this.nouvelleInstance = false;
      // Fetch l'instance de l'exercice sélectionné
      const exerciceInstanceSub = this.exerciceInstanceService
        .getExerciceOrGenerate(this.exercice.id, this.nouvelleInstance)
        .subscribe(
          (data: ExerciceInstance) => {
            this.exerciceInstanceSelectionner = data;
            this.renderEnonce(); // Render enonce after receiving the instance
          },
          (error) => {
            console.error('Error loading exercise instance:', error);
          }
        );

      this.subscription.push(exerciceInstanceSub);
    } else {
      console.error('Exercice non défini');
    }
  }

  /**
   * Rend l'énoncé en remplaçant les variables et en appliquant KaTeX.
   */
  private async renderEnonce(): Promise<void> {
    const enonceOriginal = this.exerciceSelectionner?.enonce || '';

    if (this.exerciceInstanceSelectionner && this.exerciceSelectionner) {
      // Combine constants and variables
      const variablesDict = {
        ...this.katexVariableRenderService.extractVariablesFromExerciceInstanceWithNames(
          this.exerciceInstanceSelectionner,
          this.exerciceSelectionner
        )
      };

      // Render the enonce using the KatexVariableRenderService
      this.safeHtmlContent = this.katexVariableRenderService.render(enonceOriginal, variablesDict);
    }
  }


  ngOnDestroy(): void {
    this.subscription.forEach(sub => sub.unsubscribe());
  }
}
