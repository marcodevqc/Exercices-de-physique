import { Component, OnInit, OnDestroy } from '@angular/core';
import { Etudiant } from '../../../models/etudiant';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-etudiant-card-info',
  templateUrl: './etudiant-card-info.component.html',
  styleUrl: './etudiant-card-info.component.css'
})
export class EtudiantCardInfoComponent implements OnInit, OnDestroy {
  etudiants: Etudiant[] = [];
  filteredEtudiants: Etudiant[] = [];
  etudiantSub: Subscription | undefined;
  etudiantDeleteSub: Subscription | undefined;

  sortDirection = 'asc';
  sortField: keyof Etudiant = 'nom';

  searchTerm = '';

  constructor(
    private etudiantService: EtudiantService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.etudiantSub = this.etudiantService.getEtudiants().subscribe(
      (result) => {
        this.etudiants = result;
        this.filteredEtudiants = result;
      },
      (error) => {
        console.error(error);
      }
    );
  }

  // Filtrer les étudiants en fonction du terme de recherche
  filterEtudiants() {
    const term = this.searchTerm.toLowerCase();
    this.filteredEtudiants = this.etudiants.filter(etudiant =>
      etudiant.numeroEtudiant.toString().includes(term) ||
      etudiant.nom.toLowerCase().includes(term) ||
      etudiant.prenom.toLowerCase().includes(term) 
    );
  }

  deleteEtudiant(item: any) {
    this.etudiantDeleteSub = this.etudiantService.deleteEtudiant(Number(item.id)).subscribe({
      next: () => {
        this.router.navigate(['/etudiants']);
        this.etudiants = this.etudiants.filter(x => x.id != item.id);
        this.filterEtudiants(); // Refiltrer après la suppression
      },
      error: (error) => console.error("Error deleting etudiant", error)
    });
  }

  ngOnDestroy() {
    if (this.etudiantSub) {
      this.etudiantSub.unsubscribe();
    }

    if (this.etudiantDeleteSub) {
      this.etudiantDeleteSub.unsubscribe();
    }
  }

  sort(field: keyof Etudiant) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.filteredEtudiants.sort((a, b) => {
      const valueA = a[field].toString().toLowerCase();
      const valueB = b[field].toString().toLowerCase();

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      } else if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  getSortIcon(field: keyof Etudiant) {
    if (this.sortField === field) {
      return this.sortDirection === 'asc' ? 'bi bi-caret-up-fill' : 'bi bi-caret-down-fill';
    }
    return '';
  }
}
