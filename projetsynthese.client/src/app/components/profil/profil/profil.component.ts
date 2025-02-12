import { Component, OnDestroy, OnInit } from '@angular/core';
import { Etudiant } from '../../../models/etudiant';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.css'
})
export class ProfilComponent implements OnDestroy, OnInit {
  etudiant?: Etudiant;
  loading?: boolean;
  private abonnementRoute!: Subscription;
  private abonnementEtudiant!: Subscription;
  id?: number; // Id de l'étudiant dont il faut afficher le profil

  constructor(
    private route: ActivatedRoute,
    private etudiantService: EtudiantService
  ) { }

  ngOnInit(): void {
    this.abonnementRoute = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.id = parseInt(id, 10);
        this.abonnementEtudiant = this.etudiantService.getEtudiant(this.id).subscribe(
          data => {
            this.etudiant = data;
            this.loading = false; // Arrêt du chargement une fois les données récupérées
          },
          error => {
            console.error("Erreur lors de la récupération de l'étudiant", error);
            this.loading = false; // Arrêt du chargement même en cas d'erreur
          }
        );
      } else {
        console.error("ID de l'étudiant invalide");
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    // Gestion du désabonnement des observables
    if (this.abonnementRoute) {
      this.abonnementRoute.unsubscribe();
    }
    if (this.abonnementEtudiant) {
      this.abonnementEtudiant.unsubscribe();
    }
  }
}
