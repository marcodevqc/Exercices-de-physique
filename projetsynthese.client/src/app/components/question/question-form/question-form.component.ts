import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Question } from '../../../models/question/question';
import { Subscription } from 'rxjs';
import { QuestionService } from '../../../services/question/question.service';

@Component({
  selector: 'app-question-form',
  templateUrl: './question-form.component.html',
  styleUrls: ['./question-form.component.css']
})
export class QuestionFormComponent implements OnInit {
  private subscription!: Subscription;
  question?: Question;
  estModifier = false;
  id?: number;

  constructor(
    private questionService: QuestionService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    console.log('init')
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      console.log('ID param:', idParam); // Ajoute un log pour vérifier la valeur

      if (idParam && idParam !== 'creer') {
        const id = Number(idParam);
        if (!isNaN(id)) {
          this.id = id;
          this.estModifier = true; // On est en mode modification
          this.subscription = this.questionService.getQuestion(id).subscribe(
            data => this.question = data,
            error => console.error('Erreur lors de la récupération de la question', error)
          );
        } else {
          console.error('ID de la question invalide');
        }
      } else {
        // On est en mode ajout
        this.estModifier = false;
      }
    });
  }

  
  onSubmit(): void {/*
    if (this.estModifier) {
      this.questionService.modifierQuestion(this.question.id, this.question).subscribe(
        () => this.router.navigate(['/question']),
        error => console.error('Erreur lors de la mise à jour de la question', error)
      );
    } else {
      this.questionService.ajouterQuestion(this.question).subscribe(
        () => this.router.navigate(['/question']),
        error => console.error('Erreur lors de l\'ajout de la question', error)
      );
    }*/
  }
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }
}
