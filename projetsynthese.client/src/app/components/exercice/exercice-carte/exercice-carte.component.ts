import { Component, ChangeDetectionStrategy, Input, OnInit, OnDestroy } from '@angular/core';
import { Exercice } from '../../../models/exercice';
import { QuestionService } from '../../../services/question/question.service';
import { Question } from '../../../models/question/question';
import { Subscription } from 'rxjs';
import { avoirLettreFromNumero } from '../../../utils/utils'

@Component({
  selector: 'app-exercice-carte',
  templateUrl: './exercice-carte.component.html',
  styleUrl: './exercice-carte.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExerciceCarteComponent implements OnInit, OnDestroy {
  @Input() key!: any;
  @Input() numero!: number;
  @Input() exercice: Exercice | null = null;
  questions: Question[] = [];
  getQuestionsSub: Subscription | undefined;

  constructor(private questionService: QuestionService) { }

  ngOnInit(): void {
    this.getQuestionsSub = this.questionService.getQuestions().subscribe(
      (data: Question[]) => {
        this.questions = data.filter(question => question.exerciceId === this.exercice?.id);
      },
      (error) => {
        console.log("Erreur pour le service exercice. ", error)
      }
    )
  }

  ngOnDestroy(): void {
    if (this.getQuestionsSub) {
      this.getQuestionsSub.unsubscribe();
    }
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
