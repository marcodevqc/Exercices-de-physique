import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Exercice } from '../../../models/exercice';
import { ExerciceService } from '../../../services/exercice/exercice.service';

@Component({
  selector: 'app-exercice-edit',
  templateUrl: './exercice-edit.component.html',
  styleUrl: './exercice-edit.component.css'
})
export class ExerciceEditComponent {
  public exercice: Exercice = {
      id: 0, enonce: '', questions: [], demarcheDisponible: false,
      titre: '',
      auteurId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
      activiteId: 0,
      isPublique: false,
      auteur: {
          id: 1, nom: 'Anthony', prenom: 'Marc',
          noEnseignant: '1'
      }
  };
  private id!: number;
  private abonnements: Subscription[] = [];

  constructor(
    private exerciceService: ExerciceService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.abonnements.push(this.route.paramMap.subscribe(params => {
      console.log('init exercice')
      const id = Number(params.get('id'));
      if (!isNaN(id)) {
        this.id = id;
        this.abonnements.push(this.exerciceService.getExercice(id).subscribe(
          (data) => this.exercice = data,
          (error) => console.error('Erreur lors de la récupération de l\'exercice', error)
        ));
      } else {
        console.error('ID de la question invalide');
      }
    }));
  }

  ngOnDestroy(): void {
    if (this.abonnements.length !== 0) {
      this.abonnements.forEach((abonnement) => {
        abonnement.unsubscribe()
      });
    }
  }

  EditExercice() {
    // Ajouter le code de modification et la redirection ici
    console.log("exercice modifier")
  }
}
