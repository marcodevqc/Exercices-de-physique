import { Component, OnDestroy, OnInit } from '@angular/core';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { GroupeCours } from '../../../models/groupe-cours';
import { Observable, Subscription } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';

@Component({
  selector: 'app-groupe-cours-list',
  templateUrl: './groupe-cours-list.component.html',
  styleUrls: ['./groupe-cours-list.component.css']
})
export class GroupeCoursListComponent implements OnInit, OnDestroy {
  groupeCoursList: GroupeCours[] = [];
  private subscriptions: Subscription[] = [];
  selectedGroupe: GroupeCours | null = null;
  lienGroupeCours!: string;
  role!: string;
  isArchiving = false;
  isArchived = false;
  searchTerm = "";
  isLoading = false;

  constructor(
    private groupeCoursService: GroupeCoursService,
    private modalService: NgbModal, 
    private router: Router 
  ) { }

  // Initialisation du composant, récupération des données et détermination du rôle
  ngOnInit(): void {
    // Lire l'URL pour définir le bon lien d'affichage en fonction du rôle
    if (this.router.url.startsWith("/etudiant")) {
      this.lienGroupeCours = '/etudiant/groupecours/afficher';
      this.role = 'etudiant';
    }
    else if (this.router.url.startsWith("/enseignant")) {
      this.lienGroupeCours = '/enseignant/groupecours/afficher';
      this.role = 'enseignant';
    }
    else if (this.router.url.startsWith("/admin")) {
      this.lienGroupeCours = '/admin/groupecours/afficher';
      this.role = 'admin';
    }

    let dataOrigin: Observable<GroupeCours[]>;

    // Récupérer les groupes de cours selon le rôle
    if (this.role === 'etudiant') {
      dataOrigin = this.groupeCoursService.getGroupesDeEtudiant();
    }
    else if (this.role === 'enseignant') {
      dataOrigin = this.groupeCoursService.getGroupesDeEnseignant();
    }
    else {
      dataOrigin = this.groupeCoursService.getGroupeCours();
    }

    // Abonnement à l'observable pour gérer les groupes de cours récupérés
    this.isLoading = true;
    this.subscriptions.push(dataOrigin.subscribe(
      (data: GroupeCours[]) => {
        console.log('Données reçues', data);
        this.groupeCoursList = data;
        this.isLoading = false;
      },
      (error) => {
        console.error('Erreur lors de la récupération des données', error);
        this.isLoading = false;
      }
    ));

    console.log(this.lienGroupeCours);
  }

  // Nettoyage des abonnements lors de la destruction du composant
  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe(); 
    });
  }

  // Obtenir le nombre d'étudiants pour un groupe donné
  getStudentCount(groupe: GroupeCours): number {
    let nombre = groupe.etudiants ? groupe.etudiants.length : 0;
    nombre = groupe.etudiantIdBloquer ? nombre - groupe.etudiantIdBloquer.length : nombre;
    return nombre
  }

  // Obtenir le nombre d'activités pour un groupe donné
  getActivityCount(groupe: GroupeCours): number {
    return groupe.activities ? groupe.activities.length : 0;
  }

  // Convertir le niveau SN en texte (par exemple SN1, SN2)
  getSnLevel(sn: number): string {
    return `SN${sn}`;
  }

  // Ouvrir un modal pour confirmer la suppression d'un groupe
  openDeleteModal(groupe: GroupeCours, modalContent: any) {
    this.isArchiving = false; 
    this.selectedGroupe = groupe; 
    this.modalService.open(modalContent, { ariaLabelledBy: 'modal-basic-title' });
  }

  // Ouvrir un modal pour archiver un groupe
  openArchiveModal(groupe: GroupeCours, modalContent: any) {
    this.isArchiving = true;
    this.selectedGroupe = groupe; 
    this.isArchived = groupe.archiver; 
    this.modalService.open(modalContent, { ariaLabelledBy: 'modal-basic-title' }); // Ouvrir le modal
  }

  // Supprimer le groupe sélectionné de la liste
  deleteGroupe(modal: any) {
    if (this.selectedGroupe) {
      this.groupeCoursList = this.groupeCoursList.filter(g => g.id !== this.selectedGroupe!.id); // Retirer le groupe de la liste
      //supprime le groupe dans le serveur
      this.groupeCoursService.supprimerGroupe(this.selectedGroupe.id).subscribe({
        next: () => {//success
        },
        error: (error) => {
          console.error("Erreur dans la suppression du groupe : ", error.message);
        }
      });


      this.selectedGroupe = null; // Réinitialiser la sélection
      modal.close(); // Fermer le modal
    }
  }

  // Archiver ou désarchiver le groupe sélectionné
  archiveGroupe(modal: any) {
    if (this.selectedGroupe) {
      //changer le status d'archivage
      if (this.selectedGroupe.archiver == false) { this.selectedGroupe.archiver = true; }
      else { this.selectedGroupe.archiver = false; }

      //update le client
      const index = this.groupeCoursList.indexOf(this.selectedGroupe);
      this.groupeCoursList[index] = this.selectedGroupe;

      //update dans le serveur
      this.groupeCoursService.archivageGroupe(this.selectedGroupe.id).subscribe({
        next: () => {//success
        },
        error: (error) => {
          console.error("Erreur dans la suppression du groupe : ", error.message);
        }
      });

      this.selectedGroupe = null;
      this.groupeCoursList = [...this.groupeCoursList];
      modal.close();
    }
  }

  // Vérifier si la liste contient des groupes archivés
  hasArchivedGroups(): boolean {
    return this.groupeCoursList.some(groupe => groupe.archiver);
  }
}
