import { Component, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { ConstantesUnitesService } from '../../../services/constantesUnites/constantes-unites.service';
import { Variable } from '../../../models/variable';
import { Unite } from '../../../models/unite';


@Component({
  selector: 'app-constantes-unites',
  templateUrl: './constantes-unites.component.html',
  styleUrl: './constantes-unites.component.css'
})
export class ConstantesUnitesComponent implements OnInit, OnChanges {
  constantes: Variable[] = [];
  unites: Unite[] = [];
  selectedUnite: Unite = { id: 0, nom: ''};
  selectedConstante: Variable = {
      id: 0, nom: '', max: 0, min: 0,
      increment: 0
  };
  newUnite: Unite = { id: 0, nom: '' };
  newConstante: Variable = { id: 0, nom: '', max: 0, min: 0, increment: 0 };


  constructor(private constantesUnitesService: ConstantesUnitesService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    //prendre tous les contantes 
    this.loadConstantes()
    //prendre toutes les unites
    this.loadUnites()
  }
  ngOnChanges(): void {
    //prendre tous les contantes 
    this.loadConstantes()
    //prendre toutes les unites
    this.loadUnites()
  }
  openModal(unite: Unite): void {
    this.selectedUnite = unite;
  }

  loadConstantes(): void {
    this.constantesUnitesService.getConstantes().subscribe(data => {
      this.constantes = data;
      this.cdr.detectChanges();  // déclancher manuellement lors de changement
    });
  }

  loadUnites(): void {
    this.constantesUnitesService.getUnites().subscribe(data => {
      this.unites = data;
      this.cdr.detectChanges(); // déclancher manuellement lors de changement
    });
  }

  addConstante(): void {
    if (this.newConstante.nom && this.newConstante.max != null) {
      this.constantesUnitesService.addConstante(this.newConstante)
        .subscribe(() => {
          this.loadConstantes();
          this.newConstante = { id: 0, nom: '', max: 0, min: 0, increment: 0 }; // mettre le formulaire a 0
        });
    }
  }

  addUnite(): void {
    if (this.newUnite.nom) {
      this.constantesUnitesService.addUnite(this.newUnite)
        .subscribe(() => {
          this.loadUnites();
          this.newUnite = { id: 0, nom: '' }; // mettre le formulaire a 0
        });
    }
  }

  openModalModifConstante(constante: Variable): void {
    this.selectedConstante = { ...constante };
    this.cdr.detectChanges();
  }

  openModalDelConstante(constante: Variable): void {
    this.selectedConstante = constante;
  }

  openModalModifUnite(unite: Unite): void {
    this.selectedUnite = { ...unite };
  }

  openModalDelUnite(unite: Unite): void {
    this.selectedUnite = unite;
  }

  modifyConstante(): void {
    if (this.selectedConstante?.id !== undefined) {
      this.constantesUnitesService.updateConstante(this.selectedConstante.id, this.selectedConstante)
        .subscribe(() => this.loadConstantes());
    }
  }

  deleteConstante(): void {
    if (this.selectedConstante?.id !== undefined) {
      this.constantesUnitesService.deleteConstante(this.selectedConstante.id)
        .subscribe(() => this.loadConstantes());
    }
  }

  modifyUnite(): void {
    if (this.selectedUnite) {
      this.constantesUnitesService.updateUnite(this.selectedUnite.id, this.selectedUnite)
        .subscribe(() => this.loadUnites());
    }
  }

  deleteUnite(): void {
    if (this.selectedUnite) {
      this.constantesUnitesService.deleteUnite(this.selectedUnite.id)
        .subscribe(() => this.loadUnites());
    }
  }
}


