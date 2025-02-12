import { Component, Input } from '@angular/core';
import { Question } from '../../../models/question/question';

@Component({
  template: '',
})
export abstract class ShowEtudiantQuestionBaseComponent {
  @Input() activiteId: number | undefined;
  @Input() question!: Question;
  @Input() isDateEcheanceInPast: boolean = false;
  abstract repondre(): void;
}
