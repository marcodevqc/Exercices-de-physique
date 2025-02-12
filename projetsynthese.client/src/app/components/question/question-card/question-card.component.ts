import { Question } from '../../../models/question/question';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { QuestionService } from '../../../services/question/question.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-question-card',
  templateUrl: './question-card.component.html',
  styleUrls: ['./question-card.component.css']
})
export class QuestionCardComponent implements OnInit, OnDestroy {
  questions: Question[] = []; // Liste des questions à afficher
  private subscription: Subscription | undefined; // Subscription pour la gestion des observables

  constructor(
    private questionsService: QuestionService // Service pour interagir avec les questions
  ) { }

  ngOnInit() {
    // Récupération des questions au chargement du composant
    this.subscription = this.questionsService.getQuestions().subscribe(
      (result) => {
        this.questions = result; // Affectation des questions récupérées à la variable questions
      },
      (error) => {
        console.error(error); // Affichage de l'erreur en cas d'échec
      }
    );
  }

  onRemoveQuestion(item: Question) {
    // Suppression d'une question
    this.questionsService.supprimerQuestion(item.id).subscribe(
      () => { // (result)
        console.log("Question supprimée."); // Affichage d'un message dans la console après la suppression
        this.questions = this.questions.filter(x => x.id !== item.id); // Mise à jour de la liste des questions
      },
      (error) => {
        console.log("Erreur :", error); // Affichage de l'erreur en cas d'échec de suppression
      }
    )
  }

  ngOnDestroy() {
    // Désabonnement de l'observable lorsque le composant est détruit
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  title = 'projetsynthese.client'; // Titre du projet
}
