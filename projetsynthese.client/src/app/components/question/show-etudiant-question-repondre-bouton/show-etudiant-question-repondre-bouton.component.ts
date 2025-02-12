import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-show-etudiant-question-repondre-bouton',
  templateUrl: './show-etudiant-question-repondre-bouton.component.html',
  styleUrl: './show-etudiant-question-repondre-bouton.component.css'
})
export class ShowEtudiantQuestionRepondreBoutonComponent {
  @Input() isDisabled = false;
  @Input() isLoading = false;
  @Input() variant: 'primary' | 'secondary' | 'success' | 'danger' = 'primary';
  @Input() texteBouton = 'Valider';
  @Input() icon = 'check-circle';
  @Input() visible = true;

  @Output() repondre = new EventEmitter<void>();

  getButtonClasses(): string {
    const classes = ['btn-' + this.variant];

    if (!this.visible) {
      classes.push('d-none');
    }
    return classes.join(' ');
  }

  getIconClasses(): string {
    return `bi-${this.icon}`;
  }

  onRepondre(): void {
    if (!this.isDisabled && !this.isLoading) {
      this.repondre.emit();
    }
  }
}
