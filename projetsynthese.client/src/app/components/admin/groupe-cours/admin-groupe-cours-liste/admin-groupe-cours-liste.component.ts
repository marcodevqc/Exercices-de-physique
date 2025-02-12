import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { GroupeCoursService } from '../../../../services/groupe-cours/groupe-cours.service';
import { GroupeCours } from '../../../../models/groupe-cours';
import { Subscription } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupeCoursFiltrePipe } from '../../../../pipes/groupe-cours/groupe-cours-filtre/groupe-cours-filtre.pipe';

@Component({
  selector: 'app-admin-groupe-cours-liste',
  templateUrl: './admin-groupe-cours-liste.component.html',
  styleUrls: ['./admin-groupe-cours-liste.component.css'] // Fixed the property name to 'styleUrls'
})
export class AdminGroupeCoursListeComponent implements OnInit {
  groupeCoursList: GroupeCours[] = [];
  subscription!: Subscription;
  selectedGroupe: GroupeCours | null = null;
  groupeCoursTermeRecherche = '';
  filteredGroups: GroupeCours[] = [];

  @ViewChild('deleteModal') deleteModal!: TemplateRef<any>;

  constructor(private groupeCoursService: GroupeCoursService, private modalService: NgbModal) { }

  ngOnInit(): void {
    this.subscription = this.groupeCoursService.getGroupeCours().subscribe(
      (data: GroupeCours[]) => {
        this.groupeCoursList = data;
        this.refreshGroupeCourFiltre();
      },
      (error) => {
        console.error('Error fetching entities', error);
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  // Met à jour la liste filtrer
  refreshGroupeCourFiltre(): void {
    this.filteredGroups = new GroupeCoursFiltrePipe().transform(this.groupeCoursList, this.groupeCoursTermeRecherche);
  }

  // Ouvre le modal de suppression
  openDeleteModal(groupe: GroupeCours): void {
    this.selectedGroupe = groupe;
    this.modalService.open(this.deleteModal, { ariaLabelledBy: 'modal-basic-title' });
  }

  // Supprime un groupe
  deleteGroupe(modal: any): void {
    if (this.selectedGroupe) {
      const deleteSubscription = this.groupeCoursService.supprimerGroupe(this.selectedGroupe.id).subscribe(
        () => {
          // On success, remove the group from the list
          this.groupeCoursList = this.groupeCoursList.filter(g => g.id !== this.selectedGroupe!.id);
          this.refreshGroupeCourFiltre();
          modal.close();
          this.selectedGroupe = null; // Reset selected group
        },
        (error) => {
          console.error('Error deleting group', error);
        },
        () => {
          // Unsubscribe
          deleteSubscription.unsubscribe();
        }
      );
    }
  }

}
