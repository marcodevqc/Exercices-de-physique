import { Component, OnInit, OnDestroy } from '@angular/core';
import { Enseignant } from '../../../models/enseignant';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-enseignant-card',
  templateUrl: './enseignant-card.component.html',
  styleUrl: './enseignant-card.component.css'
})
export class EnseignantCardComponent implements OnInit, OnDestroy {
  enseignants: Enseignant[] = [];
  filteredEnseignants: Enseignant[] = [];
  id = 0;
  private getProfSub: Subscription | undefined;
  private deleteProfSub: Subscription | undefined;

  sortDirection = 'asc';
  sortField: keyof Enseignant = 'noEnseignant';
  searchTerm = '';  // Ajout de la variable de recherche

  constructor(private enseignantService: EnseignantService) { }

  ngOnInit() {
    this.getProfSub = this.enseignantService.getEnseignants().subscribe(
      (result) => {
        this.enseignants = result;
        this.filteredEnseignants = result;  // Initialisation de la liste filtrée
      },
      (error) => {
        console.error(error);
      }
    );
  }

  // Filtrer les enseignants en fonction du terme de recherche
  filterEnseignants() {
    const term = this.searchTerm.toLowerCase();
    this.filteredEnseignants = this.enseignants.filter(enseignant =>
      enseignant.noEnseignant?.toString().includes(term) ||
      enseignant.nom.toLowerCase().includes(term) ||
      enseignant.prenom.toLowerCase().includes(term)
    );
  }

  onRemoveProf(enseignant: Enseignant) {
    this.deleteProfSub = this.enseignantService.deleteEnseignant(enseignant.id).subscribe(
      (result) => {
        this.enseignants = this.enseignants.filter(x => x.id != enseignant.id);
        this.filterEnseignants();  // Refiltrer après la suppression
      },
      (error) => {
        console.log("errror:", error);
      }
    );
  }

  ngOnDestroy() {
    if (this.getProfSub) {
      this.getProfSub.unsubscribe();
    }

    if (this.deleteProfSub) {
      this.deleteProfSub.unsubscribe();
    }
  }

  sort(field: keyof Enseignant) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.filteredEnseignants.sort((a, b) => {
      const valueA = a[field]?.toString().toLowerCase() || '';
      const valueB = b[field]?.toString().toLowerCase() || '';

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      } else if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  getSortIcon(field: keyof Enseignant) {
    if (this.sortField === field) {
      return this.sortDirection === 'asc' ? 'bi bi-caret-up-fill' : 'bi bi-caret-down-fill';
    }
    return '';
  }

  title = 'projetsynthese.client';
}
