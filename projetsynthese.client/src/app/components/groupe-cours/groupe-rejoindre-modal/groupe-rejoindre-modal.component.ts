import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-groupe-rejoindre-modal',
  templateUrl: './groupe-rejoindre-modal.component.html',
  styleUrl: './groupe-rejoindre-modal.component.css'
})
export class GroupeRejoindreModalComponent implements OnDestroy {
  constructor(
    private groupeCoursService: GroupeCoursService,
    private router: Router
  ) { }
  @ViewChild('groupeCode') groupeCode!: ElementRef;
  errorMessage = "";
  private subscription!: Subscription;

  public groupeRejoindreFormSubmit(btn: HTMLElement) {
    console.log(this.groupeCode.nativeElement.value);

    //essayer d'ajouter l'etudiant dans son groupe
    this.subscription = this.groupeCoursService.RejoindreGroupe(this.groupeCode.nativeElement.value).subscribe({ 
      next: () => { //refermer le modal
        btn.click();
        window.location.reload();
      },
      error: (error) => {
        if (error.status === 404) {
          this.errorMessage = "Le code entrer ne correspond à aucun groupe.";
        }
        else if (error.status === 409) {
          this.errorMessage = "Vous faites déjà partie de ce groupe.";
        }
        else if (error.status === 401) {
          this.errorMessage = "Vous n'etes pas connecter en tant qu'etudiant."
        }
        else {
          this.errorMessage = "Une erreur est survenue.";
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
