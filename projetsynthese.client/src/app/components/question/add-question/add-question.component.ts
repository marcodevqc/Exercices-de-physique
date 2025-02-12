import { Component, OnDestroy } from '@angular/core';
import { FormGroup, FormControl, Validators, ValidationErrors } from '@angular/forms';
import { QuestionService } from '../../../services/question/question.service';
import { Toast } from 'bootstrap';
import { Question } from '../../../models/question/question';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.component.html',
  styleUrls: ['./add-question.component.css']
})
export class AddQuestionComponent implements OnDestroy {
  questionForm: FormGroup;
  successMessage: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(private questionService: QuestionService) {
    // Initialisation du formulaire avec les contrôles et leurs validations
    this.questionForm = new FormGroup({
      titre: new FormControl('', [Validators.required, Validators.minLength(3)]),
      contenu: new FormControl('', [Validators.required, Validators.minLength(5)]),
      image: new FormControl(''),
      enoncerid: new FormControl('', [Validators.required, this.numberValidator])
    });
  }

  ngOnDestroy(): void {
    // Méthode appelée lors de la destruction du composant
    // Désabonnement de l'observable pour éviter les fuites de mémoire
    this.destroy$.next();
    this.destroy$.complete();
  }

  get titre() {
    return this.questionForm.get('titre');
  }

  get contenu() {
    return this.questionForm.get('contenu');
  }

  get image() {
    return this.questionForm.get('image');
  }

  get enoncerid() {
    return this.questionForm.get('enoncerid');
  }

  // Validateur pour s'assurer que le champ 'enoncerid' contient un nombre valide
  numberValidator(control: FormControl): ValidationErrors | null {
    const value = control.value;
    if (isNaN(value) || value === null || value === '') {
      return { invalidNumber: true };
    }
    return null;
  }

  // Méthode appelée lors de la soumission du formulaire
  onSubmit() {
    if (this.questionForm.valid) {
      const question: Question = this.questionForm.value;
      this.questionService.ajouterQuestion(question)
        .pipe(takeUntil(this.destroy$)) // Désabonnement automatique lors de la destruction du composant
        .subscribe({
          next: () => {
            // Affichage d'un message de succès via un toast
            const toastTrigger = document.getElementById('liveToastBtn');
            const toastLiveExample = document.getElementById('liveToast');

            if (toastTrigger && toastLiveExample) {
              const toastBootstrap = Toast.getOrCreateInstance(toastLiveExample);
              toastBootstrap.show();
            }
            // Réinitialisation du formulaire après la soumission réussie
            this.questionForm.reset();
          },
          error: () => console.log("Erreur lors du remplissage du formulaire !")
        });
    }
  }
}
