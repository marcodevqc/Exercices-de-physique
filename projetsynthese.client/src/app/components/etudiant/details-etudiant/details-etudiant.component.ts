import { Component, OnDestroy, OnInit } from '@angular/core';
import { Etudiant } from '../../../models/etudiant';
import { ActivatedRoute, Router } from '@angular/router';
import { GroupeCours } from '../../../models/groupe-cours';
import { Subscription } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdminService } from '../../../services/admin/admin.service';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { EtudiantDto } from '../../../models/DTOs/etudiant-dto';

@Component({
  selector: 'app-details-etudiant',
  templateUrl: './details-etudiant.component.html',
  styleUrls: ['./details-etudiant.component.css']
})
export class DetailsEtudiantComponent implements OnInit, OnDestroy {
  etudiant: EtudiantDto | undefined;
  private routeSub: Subscription | undefined;
  private etudiantSub: Subscription | undefined;
  private etudiantDeleteSub: Subscription | undefined
  selectedGroupe: GroupeCours | null = null;

  constructor(
    private etudiantService: EtudiantService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const id = params.get("id");

      if (id) {
        // Récupération des détails de l'étudiant
        this.etudiantSub = this.etudiantService.getEtudiant(Number(id)).subscribe({
          next: (data) => this.etudiant = data,
          error: (error) => console.error("Error getting etudiant", error)
        });
      }
    });
  }


  deleteEtudiant(item:any) {
    if (this.etudiant) {
      this.etudiantService.deleteEtudiant(Number(item.id)).subscribe({
        next: () => {
          this.router.navigate(['/admin/etudiants']);
        },
        error: (error) => console.error("Error deleting etudiant")
      });
    }
  }
  

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
    if (this.etudiantSub) {
      this.etudiantSub.unsubscribe();
    }

    if (this.etudiantDeleteSub) {
      this.etudiantDeleteSub.unsubscribe();
    }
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
