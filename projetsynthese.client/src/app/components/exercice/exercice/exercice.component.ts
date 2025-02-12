import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Exercice } from '../../../models/exercice';
import { ExerciceInstance } from '../../../models/exercice-instance';
import { SafeHtml } from '@angular/platform-browser';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-exercice',
  templateUrl: './exercice.component.html',
  styleUrl: './exercice.component.css'
})

export class ExerciceComponent implements OnChanges {
  @Input() exerciceSelectionner: Exercice | undefined;
  @Input() exerciceInstanceSelectionner: ExerciceInstance | undefined;
  @Input() activiteNom: string | undefined;

  renderedEnonce: SafeHtml = '';
  constructor(private katexVariableRenderService: KatexVariableRenderService) { }

  ngOnChanges(changes: SimpleChanges): void {
    // Recalcul les variables de l'enonce lors d'un changementix 
    if (changes['exerciceSelectionner'] || changes['exerciceInstanceSelectionner']) {
      this.renderEnonce();
    }
  }

  async ngOnInit(): Promise<void> {
    // S'assurer que les constantes sont loader avant de render
    await this.katexVariableRenderService.loadConstantes();
    this.renderEnonce();
  }

  async renderEnonce(): Promise<void> {
    const enonceOriginal = this.exerciceSelectionner?.enonce || '';

    if (this.exerciceInstanceSelectionner &&  this.exerciceSelectionner) {
      // générer le dictionnaire des variables
      const variablesDict = {
        ...this.katexVariableRenderService.extractVariablesFromExerciceInstanceWithNames(
          this.exerciceInstanceSelectionner,
          this.exerciceSelectionner
        )
      };

      console.log('Final Variables Dictionary:', variablesDict);
      console.log('Original Enonce:', enonceOriginal);

      // rendered text avec les variables et katex
      this.renderedEnonce = this.katexVariableRenderService.render(enonceOriginal, variablesDict);
    }
  }
}
