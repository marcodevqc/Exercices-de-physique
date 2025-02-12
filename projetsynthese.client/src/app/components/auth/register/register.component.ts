import { Component, OnInit, OnDestroy } from '@angular/core';
import { Toast } from 'bootstrap';
import { Router } from '@angular/router';
import { FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RegistreService } from '../../../services/registre/registre.service';
import { Subscription } from 'rxjs';
import { RegisterDto } from '../../../models/auth/register-dto';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  public formType = 'etudiant';
  private toast: Toast | null = null;
  public loading = false;  // Ajout de la propriété pour l'état de chargement
  private subscriptions: Subscription[] = []; // Liste des abonnements
  errorMessage: string | null = null;

  constructor(private router: Router, private registreService: RegistreService) { }


  // Element de validation pour le formulaire
  RegistreForm = new FormGroup({
    numero: new FormControl('', [
      Validators.required,
      Validators.pattern('^(\\d{5}|\\d{7})$')
    ]),
    courriel: new FormControl('', [
      Validators.required,
      Validators.pattern('^(\\d{5}|\\d{7})+@cegepoutaouais\\.qc\\.ca$')
    ]),
    motDePasse: new FormControl('', [
      Validators.required,
      Validators.minLength(7),
      containsUppercase,
      containsDigit,
      containsNonAlphanumeric
    ]),
    confirmationMotDePasse: new FormControl('', [
      Validators.required
    ]),
    nom: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(20)
    ]),
    prenom: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(20)
    ]),
    typeCompte: new FormControl('')
  }, { validators: [passwordsMatchValidator] });

  ngOnInit() {
    const toastEl = document.getElementById('successToast');
    if (toastEl) {
      this.toast = new Toast(toastEl);
    }
  }

  get numero() {
    return this.RegistreForm.get('numero');
  }

  get courriel() {
    return this.RegistreForm.get('courriel');
  }

  get motDePasse() {
    return this.RegistreForm.get('motDePasse');
  }

  get confirmationMotDePasse() {
    return this.RegistreForm.get('confirmationMotDePasse');
  }

  get nom() {
    return this.RegistreForm.get('nom');
  }

  get prenom() {
    return this.RegistreForm.get('prenom');
  }

  get typeCompte() {
    return this.RegistreForm.get('typeCompte');
  }

  onSubmit() {

    // Obtenez le courriel et effectuez le split pour définir le numéro
    const courriel = this.RegistreForm.get('courriel')?.value;
    const numeroControl = this.RegistreForm.get('numero');

    if (courriel && numeroControl) {
      const numero = courriel.split('@')[0];
      numeroControl.setValue(numero, { emitEvent: false }); // Définir le numéro
    }


    this.RegistreForm.patchValue({
      typeCompte: this.formType
    });

    // Vérifie la validation
    if (this.RegistreForm.valid) {
      this.loading = true;  // Activer le symbole de chargement
      const registre: RegisterDto = {
        nom: this.nom?.value || '',
        prenom: this.prenom?.value || '',
        numero: this.numero?.value || '',
        courriel: this.courriel?.value || '',
        motDePasse: this.motDePasse?.value || '',
        confirmationMotDePasse: this.confirmationMotDePasse?.value || '',
        typecompte: this.typeCompte?.value || ''
      };

      // Ajoute l'utilisateur
      const subscription = this.registreService.addUsager(registre).subscribe(
        (response) => {
          this.showToast();
          this.errorMessage = null; // Clear error messages
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 4000);
        },
        (error) => {
          this.loading = false;  // Désactiver le symbole de chargement en cas d'erreur
          // Assurez-vous de capturer le message d'erreur du backend
          if (error.status === 400 && error.error) {
            this.errorMessage = error.error;
          }
          else {
            this.errorMessage = 'Une erreur inattendue s\'est produite.';
          }
        }
      );
      this.subscriptions.push(subscription);
    } else {
      this.errorMessage = 'Erreur de validation, veuillez verifier que tous les champs soient bien remplis et ressayer';
    }
  }

  ngOnDestroy() {
    // Désinscrire tous les abonnements
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  private showToast() {
    if (this.toast) {
      this.toast.show();
    }
  }


}

// Validation pour vérifier la présence d'une majuscule
function containsUppercase(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!/[A-Z]/.test(value)) {
    return { uppercaseRequired: true };
  }
  return null;
}

// Validation pour vérifier la présence d'un chiffre
function containsDigit(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!/[0-9]/.test(value)) {
    return { digitRequired: true };
  }
  return null;
}

// Validation pour vérifier la présence d'un caractère spécial
function containsNonAlphanumeric(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!/[^a-zA-Z0-9]/.test(value)) {
    return { nonAlphanumericRequired: true };
  }
  return null;
}

// Validation pour vérifier que les mots de passe correspondent
function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const motDePasse = control.get('motDePasse')?.value;
  const confirmationMotDePasse = control.get('confirmationMotDePasse')?.value;

  if (motDePasse && confirmationMotDePasse && motDePasse !== confirmationMotDePasse) {
    return { passwordsDontMatch: true };
  }
  return null;
}


