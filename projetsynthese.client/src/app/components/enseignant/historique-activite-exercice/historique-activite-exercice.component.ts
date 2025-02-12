import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Activite } from '../../../models/activite';
import { Exercice } from '../../../models/exercice';
import { Router } from '@angular/router';
import { ActiviteService } from '../../../services/activite/activite.service';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import * as bootstrap from 'bootstrap';
import { ToastService } from '../../../services/toast/toast.service';
import { AuthService } from '../../../services/auth/auth.service';
@Component({
  selector: 'app-historique-activite-exercice',
  templateUrl: './historique-activite-exercice.component.html',
  styleUrl: './historique-activite-exercice.component.css'
})
export class HistoriqueActiviteExerciceComponent implements OnInit, OnDestroy {
  // Liste des activités et exercices de l'utilisateur
  mesActivites: Activite[] = [];
  mesExercices: Exercice[] = [];

  // Abonnements pour les activités et exercices et auth
  private mesActivitesSub!: Subscription;
  private mesExercicesSub!: Subscription;
  private userInfoSub!: Subscription;

  // Indicateurs de chargement pour les activités et exercices
  isLoadingMesActivites = true;
  isLoadingMesExercices = true;


  // Identifiant de l'utilisateur et onglet actif
  userId: string | undefined;
  activeTab: 'activites' | 'exercices' = 'activites';

  constructor(
    private activiteService: ActiviteService,
    private exerciceService: ExerciceService,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) { }

  // Initialisation des données d'activités et d'exercices lors du chargement du composant
  ngOnInit(): void {
    this.userInfoSub = this.authService.getUserInfo().subscribe({
      next: userInfo => {
        this.userId = userInfo.id;
        console.log(userInfo);
        if (this.userId) {
          this.getMesActivites();
          this.getMesExercices();
        } else {
          this.toastService.show('User ID est pas disponible', 'error');
          this.router.navigate(['/login']);
        }
      },
      error: error => {
        this.toastService.show('Erreur lors de la recuperation des informations de l\'utilisateur', 'error');
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  // Changement de l'onglet actif entre "activites" et "exercices"
  onTabChange(tab: 'activites' | 'exercices'): void {
    this.activeTab = tab;

    // Mettre à jour les classes des panneaux d'onglets
    const activitesPane = document.querySelector('#mes-activites');
    const exercicesPane = document.querySelector('#mes-exercices');

    if (tab === 'activites') {
      activitesPane?.classList.add('show', 'active');
      exercicesPane?.classList.remove('show', 'active');
    } else {
      exercicesPane?.classList.add('show', 'active');
      activitesPane?.classList.remove('show', 'active');
    }
  }

  // Récupération de la liste des activités de l'utilisateur
  getMesActivites(): void {
    if (!this.userId) {
      this.toastService.show('User ID est pas disponible', 'error');
      return;
    }

    this.isLoadingMesActivites = true;
    this.mesActivitesSub = this.activiteService.getActiviteByAuteur(this.userId).subscribe({
      next: (data: Activite[]) => {
        this.mesActivites = Array.isArray(data) ? data : [data];
        this.isLoadingMesActivites = false;
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des activités:', error);
        this.mesActivites = [];
        this.isLoadingMesActivites = false;
        //this.toastService.show('Erreur loading activities', 'error');
      }
    });
  }

  // Récupération de la liste des exercices de l'utilisateur
  getMesExercices(): void {
    if (!this.userId) {
      this.toastService.show('User ID est pas disponible', 'error');
      return;
    }

    this.isLoadingMesExercices = true;
    this.mesExercicesSub = this.exerciceService.getExercicesByAuteur(this.userId).subscribe({
      next: (data: Exercice[]) => {
        this.mesExercices = data;
        this.isLoadingMesExercices = false;
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des exercices:', error);
        this.mesExercices = [];
        this.isLoadingMesExercices = false;
        //this.toastService.show('Error loading exercises', 'error');
      }
    });
  }

  // Suppression d'une activité avec mise à jour de la liste
  onSupprimerActiviteSuccess(id: number) {
    this.mesActivites = this.mesActivites.filter((activite) => activite.id !== id);
    this.toastService.show('Activité supprimée avec succès', 'success');
  }

  // Suppression d'un exercice avec mise à jour de la liste
  onSupprimerExerciceSuccess(id: number) {
    this.mesExercices = this.mesExercices.filter((exercice) => exercice.id !== id);
    this.toastService.show('Exercice supprimé avec succès', 'success');
  }

  // Rendre une activité publique
  onRendrePubliqueSuccess(id: number) {
    this.mesActivites = this.mesActivites.filter(activite =>
      activite.id === id
        ? { ...activite, isPublique: true }
        : activite
    );
    this.toastService.show('Activité rendue publique avec succès', 'success');
    //window.location.reload();
  }

  // Rendre une activité privée
  onRendrePriveeSuccess(id: number) {
    this.mesActivites = this.mesActivites.filter(activite =>
      activite.id === id
        ? { ...activite, isPublique: false }
        : activite
    );
    this.toastService.show('Activité rendue privée avec succès', 'success');
    //window.location.reload();
  }

  // Nettoyage des abonnements lors de la destruction du composant
  ngOnDestroy(): void {
    if (this.mesActivitesSub) this.mesActivitesSub.unsubscribe();
    if (this.mesExercicesSub) this.mesExercicesSub.unsubscribe();
    if (this.userInfoSub) this.userInfoSub.unsubscribe();
  }
}
