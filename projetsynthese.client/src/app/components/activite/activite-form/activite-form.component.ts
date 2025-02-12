import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Activite } from '../../../models/activite';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { Toast } from 'bootstrap';

@Component({
  selector: 'app-activite-form',
  templateUrl: './activite-form.component.html',
  styleUrl: './activite-form.component.css'
})
export class ActiviteFormComponent implements OnInit, OnDestroy {
  private subscription!: Subscription;
  private subscriptionForm!: Subscription;
  activite: Activite = {
      id: 0, nom: '', description: '', isPublique: false,
    auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
      isArchiver: false,
    rappelsActivite: [],
    auteur: {
      id: 0,
      utilisateurId: '008312e8-fe98-4eff-83d2-ae20ad8e57b4',
      nom: "John Doe",
      prenom: "John",
      noEnseignant: "12345"
    }
  }
  estModifier = false;
  id?: number;
  private toast: Toast | null = null;

  constructor(
    private activiteService: ActiviteService,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');

      if (idParam && idParam !== 'creer') {
        const id = Number(idParam);
        if (!isNaN(id)) {
          this.id = id;
          this.estModifier = true;
          this.subscription = this.activiteService.getActiviteById(id).subscribe(
            data => this.activite = data,
            error => console.error('Erreur lors de la récupération de l\'activite', error)
          );
        } else {
          console.error('Id activite invalide');
        }
      } else {
        this.estModifier = false;
      }
    });

    // Initialize the toast
    const toastEl = document.getElementById('successToast');
    if (toastEl) {
      this.toast = new Toast(toastEl);
    }
  }

  onSubmit(): void {
    console.log('Form submitted:', this.activite);

    if (this.estModifier) {
      this.activiteService.modifierActivite(this.activite.id, this.activite).subscribe(
        () => {
          console.log('Modification success');
          this.showToast();
          setTimeout(() => this.router.navigate(['/activite']), 3000);
        },
        (error) => {
          console.error('Error pendant la modification', error);
        }
      );
    } else {
      this.activiteService.ajoutActivite(this.activite).subscribe(
        () => {
          console.log('Creation successful');
          this.showToast();
          setTimeout(() => this.router.navigate(['/activite']), 3000);
        },
        (error) => {
          console.error('Error pendant la creation', error);
        }
      );
    }
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
    if (this.subscriptionForm) {
      this.subscriptionForm.unsubscribe()
    }
  }

  annuler(): void {
    this.location.back();  // Retourne à la page précédente
  }

  private showToast(): void {
    if (this.toast) {
      this.toast.show();
    }
  }
}
