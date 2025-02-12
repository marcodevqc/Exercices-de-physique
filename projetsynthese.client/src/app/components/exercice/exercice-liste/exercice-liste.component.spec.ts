import { Component } from '@angular/core';
import { Exercice } from '../../../models/exercice';
import { Subscription } from 'rxjs';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-exercice-liste',
  templateUrl: './exercice-liste.component.html',
  styleUrl: './exercice-liste.component.css'
})
export class ExerciceListeComponent {
  public exercices: Exercice[] = [];
  private abonnement!: Subscription;

  constructor(
    private exerciceService: ExerciceService,
    private router: Router) { }

  ngOnInit(): void {
    this.abonnement = this.exerciceService.getExercices().subscribe(
      (data) => {
        console.log("Data received: ", data);
        this.exercices = data;
      },
      (error) => {
        console.error('Error fetching exercices', error);
      }
    );
  }

  ngOnDestroy(): void {
    if (this.abonnement) {
      this.abonnement.unsubscribe();
    }
  }
}

