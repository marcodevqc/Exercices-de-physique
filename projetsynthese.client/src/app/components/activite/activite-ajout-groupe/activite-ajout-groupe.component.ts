/* eslint-disable @typescript-eslint/no-inferrable-types */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { ActiviteService } from '../../../services/activite/activite.service';
import { GroupeCours } from '../../../models/groupe-cours';
import { Activite } from '../../../models/activite';
import { Subscription } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { SessionActiviteService } from '../../../services/session-activite/session-activite.service'
import { ToastService } from '../../../services/toast/toast.service';

/**
 * Composant pour l'ajout d'une activité à un groupe de cours.
 * Ce composant permet de récupérer les informations d'un groupe et d'une activité,
 * de valider les dates de publication et d'échéance, et de soumettre l'activité
 * avec les détails fournis.
 */
@Component({
  selector: 'app-activite-ajout-groupe',
  templateUrl: './activite-ajout-groupe.component.html',
  styleUrls: ['./activite-ajout-groupe.component.css']
})
export class ActiviteAjoutGroupeComponent implements OnInit, OnDestroy {
  modeFormulaire: string | null = null;// Le mode du formulaire pour ajouter/créer une activité
  groupeId: number | null = null; // Identifiant du groupe de cours
  activiteId: number | null = null; // Identifiant de l'activité
  groupe: GroupeCours | undefined; // Informations du groupe de cours
  activite: Activite | undefined; // Informations de l'activité
  dateEcheance?: Date; // Date d'échéance de l'activité
  echeanceTime?: string; // Heure d'échéance de l'activité
  datePublication?: Date; // Date de publication de l'activité
  publicationTime?: string; // Heure de publication de l'activité
  isEcheanceDateValid: boolean = true; // Indicateur de validation de la date d'échéance
  isPublicationDateValid: boolean = true; // Indicateur de validation de la date de publication
  private subscriptions: Subscription[] = []; // Liste des abonnements aux observables
  exerciceToRemove: any; // Exercice à retirer de l'activité
  exerciceListToRemove: any[] = []; // List d'exercice à retirer
  exercicesFiltre: any[] = []; // List d'exercice à afficher
  
  activityForm: FormGroup; // Formulaire pour gérer l'activité
  exercices: any[] = []; // Liste des exercices
  isSubmitted!: boolean; // Le formulaire a submit

  currentRoute: string | null = null
  retourRedirect: any[] = []
  savedData: any;

  errors: string[] = []; // Variable pour stocker les erreurs (serveur)

  noWhitespaceValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value && control.value.trim().length === 0) {
        return { whitespace: true };  // Return error if only whitespace is present
      }
      return null;  // Return null if valid
    };
  }

  constructor(
    private route: ActivatedRoute, // Service pour accéder aux paramètres de route
    private groupeCoursService: GroupeCoursService, // Service pour gérer les groupes de cours
    private activiteService: ActiviteService, // Service pour gérer les activités
    private modalService: NgbModal, // Service pour gérer les modaux
    private toastService: ToastService, // Service pour les toasts
    private router: Router, // Service pour la navigation
    private fb: FormBuilder, // Service pour la création des formulaires
    private sessionService: SessionActiviteService //Service pour la session
  ) {
    // Initialisation du formulaire d'activité
    this.activityForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(3), this.noWhitespaceValidator()]],
      description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(300), this.noWhitespaceValidator()]],
      publique: [false],
      datePublication: [''],
      publicationTime: [''],
      dateEcheance: [''],
      echeanceTime: [''],
      ordreAleatoire: [false],
    });
  }

  ngOnInit(): void {
    // Récupère l'identifiant du groupe et de l'activité depuis l'URL
    this.groupeId = this.route.snapshot.paramMap.get('groupeId') ?
      parseInt(this.route.snapshot.paramMap.get('groupeId')!, 10) : null;
    this.activiteId = this.route.snapshot.paramMap.get('activiteId') ?
      parseInt(this.route.snapshot.paramMap.get('activiteId')!, 10) : null;

    // Récupère le mode du formulaire
    this.modeFormulaire = this.route.snapshot.queryParamMap.get('modeForm') ?
      this.route.snapshot.queryParamMap.get('modeForm') : 'ajouter';

    //Récupérer la route
    this.currentRoute = this.router.url;
    // Récupère les données du groupe correspondant
    if (this.groupeId !== null) {
      const groupeSubscription = this.groupeCoursService.getGroupeCoursById(this.groupeId).subscribe(
        (groupe: GroupeCours) => {
          this.groupe = groupe;
        },
        (error) => {
          console.error('Échec du chargement du groupe:', error);
        }
      );
      this.subscriptions.push(groupeSubscription);
    }

    // Récupère les données de l'activité correspondante et initialise le formulaire selon le mode du formulaire | soit ajouter à groupe, ou modifier
    if (this.activiteId !== null) {
      const activiteSubscription = this.activiteService.getActiviteById(this.activiteId).subscribe(
        (activite: Activite) => {
          this.activite = activite;
          if (this.modeFormulaire != 'modifier') {
            if (!this.savedData) {
              this.activityForm.patchValue({
                nom: activite.nom,
                description: activite.description,
                publique: false,
              });
            }
            this.exercices = activite.exercices || [];
            console.log("activite", activite)
            this.filterExercices();
          }
          else {
            if (!this.savedData) {
              this.activityForm.patchValue({
                nom: activite.nom,
                description: activite.description,
                datePublication: activite.datePublication ? new Date(activite.datePublication).toISOString().slice(0, 10) : '',
                publicationTime: activite.datePublication ? this.getFormattedTime(new Date(activite.datePublication)) : '',
                dateEcheance: activite.dateEcheance ? new Date(activite.dateEcheance).toISOString().slice(0, 10).toString() : '',
                echeanceTime: activite.dateEcheance ? this.getFormattedTime(new Date(activite.dateEcheance)) : '',
                publique: activite.isPublique,
              });
            }
            this.exercices = activite.exercices || [];
            this.setRetourRedirect();
            this.filterExercices();
          }
        },
        (error) => {
          console.error('Échec du chargement de l\'activité:', error);
        }
      );
      this.subscriptions.push(activiteSubscription);
    }
    
  }

  filterExercices() {
    this.exercicesFiltre = this.exercices.filter(exercice =>
      !this.exerciceListToRemove.some(remove => remove.id === exercice.id)
    );
  }

  ngOnDestroy(): void {
    // Se désabonne de tous les abonnements aux observables
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }

  /**
 * Valide les dates et heures de publication et d'échéance.
 * @returns {boolean} true si les dates et heures sont valides, sinon false
 */
  validateDates(): boolean {
    const now = new Date();
    now.setDate(now.getDate() - 1);

    // Récupère les valeurs des champs de formulaire
    const datePublication = this.activityForm.get('datePublication')?.value
      ? new Date(this.activityForm.get('datePublication')?.value)
      : null;

    const timePublication = this.activityForm.get('publicationTime')?.value;

    const dateEcheance = this.activityForm.get('dateEcheance')?.value
      ? new Date(this.activityForm.get('dateEcheance')?.value)
      : null;

    const timeEcheance = this.activityForm.get('echeanceTime')?.value;

    if (this.modeFormulaire === 'modifier') {
      // En mode "modifier", la validation de la date de publication est ignorée
      this.isPublicationDateValid = true;

      // Valide la date (et l'heure si applicable) d'échéance
      this.isEcheanceDateValid = !dateEcheance ||
        (datePublication
          ? this.validateDateAndTime(datePublication, timePublication, dateEcheance, timeEcheance)
          : new Date(dateEcheance) > now);
    } else {
      // En mode "créer", la date de publication doit être aujourd'hui ou plus tard
      this.isPublicationDateValid =
        !datePublication || datePublication >= now;

      // Valide la date (et l'heure si applicable) d'échéance
      this.isEcheanceDateValid = !dateEcheance ||
        (datePublication
          ? this.validateDateAndTime(datePublication, timePublication, dateEcheance, timeEcheance)
          : new Date(dateEcheance) > now);
    }

    // Retourne true si les deux validations sont correctes
    return this.isPublicationDateValid && this.isEcheanceDateValid;
  }

  // Méthode pour soumettre l'activité
  submitActivite() {
    this.isSubmitted = true;
    if (this.activityForm.invalid) {
      return;
    }

    if (this.validateDates()) {
      let newActivity: Activite;

      if (this.modeFormulaire == 'modifier') {
        // Créer la nouvelle activité modifier
        newActivity = {
          id: this.activite?.id || 0,
          nom: this.activityForm.get('nom')?.value,
          description: this.activityForm.get('description')?.value,
          isPublique: this.activityForm.get('publique')?.value,
          datePublication: this.toDate(this.combineDateTime(this.activityForm.get('datePublication')?.value, this.activityForm.get('publicationTime')?.value, false)),
          dateEcheance: this.toDate(this.combineDateTime(this.activityForm.get('dateEcheance')?.value, this.activityForm.get('echeanceTime')?.value, true)),
          groupeCoursId: this.groupe?.id,
          rappelsActivite: [],
          auteur: {
            id: 1,
            utilisateurId: '008312e8-fe98-4eff-83d2-ae20ad8e57b4',
            nom: 'Enseignant',
            prenom: 'Enseignant',
            noEnseignant: '12345'
          },
          auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
          isArchiver: false
        };
      } else {
        // Créer la nouvelle activité
        newActivity= {
          id: 0,
          nom: this.activityForm.get('nom')?.value,
          description: this.activityForm.get('description')?.value,
          isPublique: this.activityForm.get('publique')?.value,
          datePublication: this.toDate(this.combineDateTime(this.activityForm.get('datePublication')?.value, this.activityForm.get('publicationTime')?.value, false)),
          dateEcheance: this.toDate(this.combineDateTime(this.activityForm.get('dateEcheance')?.value, this.activityForm.get('echeanceTime')?.value, true)),
          exercices: this.exercicesFiltre,
          groupeCoursId: this.groupe?.id,
          rappelsActivite: [],
          auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
          isArchiver: false,
        };
      }



      // Si le mode du formlaire est 'creer'
      if (this.modeFormulaire === 'creer') {
        const creerQuestionSub = this.activiteService.ajoutActivite(newActivity).subscribe({
          next: (response) => {
            if (this.groupe?.id) {
              this.toastService.show('Activité créée avec succès !', 'success'); // Toast de confirmation
              this.router.navigate(['/enseignant/groupecours/afficher', this.groupeId]);
            }
            this.errors = []; // Vider les erreurs
          },
          error: (err) => {
            if (err.status === 400 && err.error?.errors) {
              this.errors = err.error.errors; // Afficher les erreurs
            } else {
              this.errors = ["Une erreur s'est produite, veuillez réessayer plus tard"];
            }
          }
        });
        this.subscriptions.push(creerQuestionSub);

      } else if (this.modeFormulaire === 'modifier') {
        const modifierQuestionSub = this.activiteService.modifierActivite(this.activite?.id || 0, newActivity).subscribe({
          next: (response) => {
            if (this.groupe?.id) {
              this.toastService.show('Activité modifiée avec succès !', 'success'); // Toast de confirmation
              this.router.navigate(['/enseignant/groupecours/afficher', this.groupeId]);
            } else if (!this.groupe && this.activite) {
              this.router.navigate(['/enseignant/mon-historique']);
            }
            this.errors = [];
          },
          error: (err) => {
            if (err.status === 400 && err.error?.errors) {
              this.errors = err.error.errors;
            } else {
              this.errors = ["Une erreur s'est produite, veuillez réessayer plus tard"];
            }
          }
        });
        this.subscriptions.push(modifierQuestionSub);

      } else {
        const cloneActiviteSub = this.activiteService.cloneActivite(newActivity).subscribe({
          next: (response) => {
            if (this.groupe?.id) {
              this.toastService.show('Activité ajoutée avec succès !', 'success'); // Toast de confirmation
              this.router.navigate(['/enseignant/groupecours/afficher', this.groupe.id]);
            }
            this.errors = []; 
          },
          error: (err) => {
            if (err.status === 400 && err.error?.errors) {
              this.errors = err.error.errors;
            } else {
              this.errors = ["Une erreur s'est produite, veuillez réessayer plus tard"];
            }
          }
        });
        this.subscriptions.push(cloneActiviteSub);
      }
    } else {
      console.error('Échec de la validation');
      return;
    }
  }

  /**
* Combiner la date et le temps ensemble.
* @param date - La date (YYYY-MM-DD).
* @param time - Le temps (HH:MM).
* @returns Un string qui représente la date en format ISO 8601 ou null si les deux valeurs sont nulles.
*/
  private combineDateTime(date: string | null, time: string | null, isEcheance: boolean): string | null {
    // Return null si date et time sont null
    if (!date && !time) {
      return null;
    }

    const defaultDate = new Date();

    // Utiliser la date d'aujourd'hui si `date` est null mais time n'est pas null
    const formattedDate = date || defaultDate.toISOString().split("T")[0];


    // Utiliser "00:00" si `time` est null pour la date de publication, "23:59" pour l'échéance
    var formattedTime = time || "00:00";
    if (isEcheance) {
      formattedTime = time || "23:59";
    }
    

    return new Date(`${formattedDate}T${formattedTime}:00.000Z`).toISOString();
  }

  toDate(dateString: string | null): Date | undefined {
    return dateString ? new Date(dateString) : undefined;
  }

  // Méthode pour gérer le changement de date
  onDateChange(): void {
    this.validateDates();
  }

  /**
 * Valide une date et une heure pour publication et échéance.
 * Si les deux dates sont identiques, valide que l'heure d'échéance est postérieure à l'heure de publication.
 * @param datePublication La date de publication
 * @param timePublication L'heure de publication
 * @param dateEcheance La date d'échéance
 * @param timeEcheance L'heure d'échéance
 * @returns {boolean} true si les dates/temps sont valides, sinon false
 */
  private validateDateAndTime(
    datePublication: Date,
    timePublication: string | null,
    dateEcheance: Date,
    timeEcheance: string | null
  ): boolean {
    if (datePublication.toDateString() !== dateEcheance.toDateString()) {
      // Si les dates sont différentes, valide seulement que l'échéance est postérieure à la publication
      return dateEcheance > datePublication;
    }

    const isTimePublicationSet = !!timePublication;
    const isTimeEcheanceSet = !!timeEcheance;

    if (isTimePublicationSet && !isTimeEcheanceSet) {
      return false
    }

    // Si les dates sont identiques, valide les heures
    const pubTime = this.parseTimeToDate(timePublication, datePublication);
    const echTime = this.parseTimeToDate(timeEcheance, dateEcheance);

    return !pubTime || !echTime || echTime >= pubTime;
  }

  /**
 * Convertit une chaîne de caractères au format HH:mm en objet Date.
 * L'objet Date généré utilise une date de base pour compléter les heures et minutes.
 * @param timeString Heure au format HH:mm
 * @param baseDate La date de base
 * @returns {Date | null} L'objet Date correspondant, ou null si timeString est invalide
 */
  private parseTimeToDate(timeString: string | null, baseDate: Date): Date | null {
    if (!timeString) return null;

    const [hours, minutes] = timeString.split(':').map(Number);
    const dateWithTime = new Date(baseDate);
    dateWithTime.setHours(hours, minutes, 0, 0);
    return dateWithTime;
  }

  // Méthode pour ouvrir le modal de confirmation
  openConfirmationModal(exercice: any, modalContent: any) {
    this.exerciceToRemove = exercice;
    this.modalService.open(modalContent, { ariaLabelledBy: 'modal-basic-title' });
  }

  // Méthode pour retirer un exercice de l'activité
  removeExercice(modal: any) {
    if (this.exercices && this.exerciceToRemove) {
      this.exerciceListToRemove.push(this.exerciceToRemove)
      this.exerciceToRemove = null; // Réinitialiser l'exercice à retirer
      this.filterExercices();
      modal.close(); // Fermer le modal
    }
  }

  // Méthode pour avoir la temps pour la publication ou l'échéance
  getFormattedTime(date: Date): string | null {
    // Vérifier si le temps est 0, si oui retourner null
    if (date.getUTCHours() === 0 && date.getUTCMinutes() === 0) {
      return null;
    }

    // Get heures et minutes
    const hours = date.getHours();
    const minutes = date.getMinutes();

    const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    return formattedTime;
  }

  /**
   * Méthode pour avoir la bonne redirection si on clique sur le bouton retour du formulaire
   */
  setRetourRedirect(): void {
    if (this.groupe?.id) {
      this.retourRedirect = ['/enseignant/groupecours/afficher', this.groupe.id]
    } else if (!this.groupe && this.activite) {
      this.retourRedirect = ['/enseignant/mon-historique'];
    }
  }

}
