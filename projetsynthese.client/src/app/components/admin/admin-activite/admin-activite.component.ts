import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Activite } from '../../../models/activite';
import { ActiviteService } from '../../../services/activite/activite.service';

// *********** CLASSE NON UTILISÉ POUR VERSION FINALE ***********
// Code enlever du site car pas programmé pour la version final
//code inspiré de archive-activite.component d'enseignant
@Component({
  selector: 'app-admin-activite',
  templateUrl: './admin-activite.component.html',
  styleUrl: './admin-activite.component.css'
})

export class AdminActiviteComponent {
  activites: Activite[] = [];
  private subscription!: Subscription;

  constructor(
    private activiteService: ActiviteService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.subscription = this.activiteService.getActivite().subscribe(
      (data) => {
        console.log('Data rec:', data);
        this.activites = data;
      },
      (error) => {
        console.log('error', error)
      }
    )
  }

  //navigation

  goToActivite(id: number) {
    this.router.navigate([`/activite/${id}`]); //vers un page detail
  }

  /*
  ajouterActivite(): void {
    this.router.navigate(['/activite/creer']); // vers le formulaire d'ajout
  }
  */

  // catch quand on click sur un element
  onElementClick(activite: Activite) {
    console.log("you clicked on : " + activite.nom);
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }
}

