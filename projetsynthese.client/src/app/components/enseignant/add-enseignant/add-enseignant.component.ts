import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { Toast } from 'bootstrap';
import { Enseignant } from '../../../models/enseignant';

@Component({
  selector: 'app-add-enseignant',
  templateUrl: './add-enseignant.component.html',
  styleUrl: './add-enseignant.component.css'
})
export class AddEnseignantComponent {
  enseignantForm = new FormGroup({
    noEnseignant: new FormControl('', [Validators.required, Validators.minLength(4), Validators.maxLength(4)]),
    nom: new FormControl('', [Validators.required, Validators.minLength(3)]),
    prenom: new FormControl('', [Validators.required, Validators.minLength(3)]),
  });

  constructor(
    private enseignantService: EnseignantService
  ) { }

  get nom() {
    return this.enseignantForm.get('nom');
  }

  get prenom() {
    return this.enseignantForm.get('prenom');
  }

  get NoEnseignant() {
    return this.enseignantForm.get('noEnseignant');
  }


  onSubmit() {
    if (this.enseignantForm.valid) {
      const enseignant: Enseignant = {
        id: 0,
        utilisateurId: 'random',
        nom: "random",
        prenom: "random",
        noEnseignant: "random",
      };

      this.enseignantService.addEnseignant(enseignant).subscribe({
        next: () => {
          const toastTrigger = document.getElementById('liveToastBtn')
          const toastLiveExample = document.getElementById('liveToast')

          if (toastTrigger && toastLiveExample) {
            const toastBootstrap = Toast.getOrCreateInstance(toastLiveExample)
            toastBootstrap.show()
          }
          this.enseignantForm.reset(); 
        },
        error: () => console.log("Error while filling out form !")
      });
    }
  }
}
