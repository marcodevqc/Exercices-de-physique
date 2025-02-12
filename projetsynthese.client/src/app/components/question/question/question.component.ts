import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { QuestionService } from '../../../services/question/question.service';
import { Question } from '../../../models/question/question';

@Component({
  selector: 'app-question',
  templateUrl: './question.component.html',
  styleUrls: ['./question.component.css']
})
export class QuestionComponent implements OnInit {
  question?: Question; // Utilisation du type optionnel
  id?: number;

  constructor(
    private questionService: QuestionService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      console.log('init question')
      const id = Number(params.get('id'));
      if (!isNaN(id)) {
        this.id = id;
        this.questionService.getQuestion(id).subscribe(
          data => this.question = data,
          error => console.error('Erreur lors de la récupération de la question', error)
        );
      } else {
        console.error('ID de la question invalide');
      }
    });
  }

  ngAfterViewChecked(): void {
    (window as any).MathJax.typeset();
  }

  retour(): void {
    this.router.navigate(['/question']);
  }
}
