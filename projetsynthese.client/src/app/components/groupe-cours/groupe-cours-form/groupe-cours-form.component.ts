import { Component, OnDestroy, OnInit, Input } from '@angular/core';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { GroupeCours } from '../../../models/groupe-cours';

@Component({
  selector: 'app-groupe-cours-form',
  templateUrl: './groupe-cours-form.component.html',
  styleUrls: ['./groupe-cours-form.component.css']
})
export class GroupeCoursFormComponent implements OnInit, OnDestroy {
  @Input() isEditMode = false;
  groupeCoursForm!: FormGroup;
  submitted = false;
  successMessage = '';
  currentGroupe: GroupeCours | null = null;
  private destroy$ = new Subject<void>();
  showLienModal = false;
  currentLien = '';
  campusList: string[] = ['Gabrielle-Roy', 'Félix-Leclerc'];// Liste des choix de campus pour le select
  redirect?: string;// variable pour avoir le lien du redirect
  private subscription!: Subscription;

  constructor(
    private groupeCoursService: GroupeCoursService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.groupeCoursForm = new FormGroup({
      nom: new FormControl('', [Validators.required, Validators.minLength(3)]),
      sn: new FormControl('', [Validators.required]),
      campus: new FormControl('', [Validators.required]),
      lien: new FormControl(''),
      code: new FormControl('', [Validators.required]),
      numgroupe: new FormControl('', [Validators.required, Validators.min(1)])
    });
  }

  /**
   * Initialise le composant.
   * Vérifie si nous sommes en mode édition en cherchant un ID dans l'URL.
   * Si en mode édition, charge les données du groupe.
   * Sinon, génère un nouveau lien pour le groupe.
   */
  ngOnInit(): void {
    const redirectParam = this.route.snapshot.queryParamMap.get('redirectTo');
    if (redirectParam) {
      this.redirect = redirectParam;
    }
    const groupeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!groupeId;

    if (this.isEditMode) {
      //ajouter une subcription
      this.subscription = this.groupeCoursService.getGroupeCoursById(+groupeId!).subscribe(
        (data: GroupeCours) => { //j'ai bien recu les donnees
          console.log('Data received', data)
          this.currentGroupe = data

          this.loadGroupeCours(); //deplacement de cette fonction dans mon abonnement
        }, (error) => { console.error('Error fetching group course', error); }); //au cas ou j'ai une erreur
    } else {
      this.generateLien();
    }
  }

  /**
   * Nettoie les ressources lors de la destruction du composant.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   * Charge les données d'un groupe de cours existant.
   */
  loadGroupeCours(): void {
    if (this.currentGroupe) {
      this.groupeCoursForm.patchValue({
        nom: this.currentGroupe.nom,
        sn: this.currentGroupe.sn,
        campus: this.currentGroupe.campus,
        lien: this.currentGroupe.lien,
        code: this.currentGroupe.code,
        numgroupe: this.currentGroupe.numgroupe
      });
      this.currentLien = this.currentGroupe.lien || '';
    }
  }

  /**
   * Gère la soumission du formulaire.
   * Valide le formulaire, génère un lien si nécessaire, et simule la création/modification d'un groupe.
   */
  onSubmit(): void {
    this.submitted = true;

    if (this.groupeCoursForm.invalid) {
      console.error("Formulaire invalide");
      return;
    }

    if (!this.groupeCoursForm.get('lien')?.value) {
      this.generateLien();
    }

    const groupeCours: GroupeCours = {
      ...this.groupeCoursForm.value,
      id: this.isEditMode ? this.currentGroupe?.id : 0,
      lien: `${this.groupeCoursForm.get('lien')?.value}`,
      enseignantId: this.isEditMode ? this.currentGroupe?.enseignantId : 1,
      archiver: this.isEditMode ? this.currentGroupe?.archiver : false,
      sn: parseInt(this.groupeCoursForm.value.sn),
    };


    //creation d'un groupe cours
    if (!this.isEditMode) {
      groupeCours.etudiantIdBloquer = new Array<number>;
      this.groupeCoursService.creerGroupe(groupeCours).subscribe({
        next: () => { //success
          this.successMessage = "Le groupe a bien été créé !";
          this.currentLien = groupeCours.lien;
          this.showLienModal = true;
        },
        error: (error) => { //erreur
          console.error("Erreur dans la creation du groupe : ", error.message);
        }
      });
    }

    //modifier un groupe cours
    if (this.isEditMode) {
      if (this.currentGroupe) {
        groupeCours.etudiantIdBloquer = this.currentGroupe.etudiantIdBloquer
      } else {
        groupeCours.etudiantIdBloquer = new Array<number>
      }
      this.groupeCoursService.modifierGroupe(groupeCours).subscribe({
        next: () => { //success
          this.successMessage = "Le groupe a bien été modifié !";
          this.currentLien = groupeCours.lien;
          this.showLienModal = true;
        },
        error: (error) => { //erreur
          console.error("Erreur dans la modification du groupe : ", error.message);
        }
      });
    }
  }

  /**
   * Génère un nouveau lien aléatoire pour le groupe.
   * Met à jour le formulaire et la propriété currentLien.
   */
  generateLien(): void {
    this.groupeCoursService.genereCodeInvitation().subscribe((value: string) => {
      this.currentLien = value;
    });

    this.groupeCoursForm.patchValue({ lien: this.currentLien });
  }

  /**
   * Régénère le lien du groupe.
   * Utilise la méthode generateLien pour créer un nouveau lien.
   */
  regenerateLien(): void {
    this.generateLien();
  }

  /**
   * Ferme la modal affichant le lien du groupe.
   * Redirige l'utilisateur vers la liste des groupes.
   */
  closeLienModal(): void {
    this.showLienModal = false;
    this.router.navigate([this.redirect || '/enseignant/mesgroupes']);
  }
}
