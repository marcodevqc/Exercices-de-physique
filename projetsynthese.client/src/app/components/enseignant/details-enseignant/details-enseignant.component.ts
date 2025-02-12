import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Enseignant } from '../../../models/enseignant';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { GroupeCours } from '../../../models/groupe-cours';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EnseignantDto } from '../../../models/DTOs/enseignant-dto';

@Component({
  selector: 'app-details-enseignant',
  templateUrl: './details-enseignant.component.html',
  styleUrl: './details-enseignant.component.css'
})
export class DetailsEnseignantComponent implements OnInit, OnDestroy {
  enseignant: EnseignantDto | undefined;
  private routeSub: Subscription | undefined;
  private enseignantSub: Subscription | undefined;
  private enseignantDeleteSub: Subscription | undefined
  selectedGroupe: GroupeCours | null = null;

  constructor(
    private enseignantService: EnseignantService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const id = params.get("id");

      if (id) {
        this.enseignantSub = this.enseignantService.getEnseignant(Number(id)).subscribe({
          next: (data) => this.enseignant = data,
          error: (error) => console.error("Error getting professeur", error)
        });
      }
    });
  }

  deleteEnseignant(enseignant: Enseignant) {
    if (this.enseignant) {
      this.enseignantService.deleteEnseignant(Number(enseignant.id)).subscribe({
        next: () => {
          // Retourne à la liste des enseignants
          this.router.navigate(['/admin/enseignants']);
        },
        error: (error) => console.error("Erreur durant la suppression de l'enseignant ", error)
      });
    }
  }


  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
    if (this.enseignantSub) {
      this.enseignantSub.unsubscribe();
    }

    if (this.enseignantDeleteSub) {
      this.enseignantDeleteSub.unsubscribe();
    }
  }

  navigateToModifierEnseignant(id: number) {
    this.router.navigate(['admin/enseignant/modifier', id]);
  }

  // Methodes pour le contenu de la "card""
  getStudentCount(groupe: GroupeCours): number {
    return groupe.etudiants ? groupe.etudiants.length : 0;
  }

  getActivityCount(groupe: GroupeCours): number {
    return groupe.activities ? groupe.activities.length : 0;
  }

  getSnLevel(sn: number): string {
    return `SN${sn}`;
  }
}
