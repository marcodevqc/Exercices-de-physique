import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';  // Adjust the path as needed
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import Toast from 'bootstrap/js/dist/toast';

@Component({
  selector: 'app-add-etudiant',
  templateUrl: './add-etudiant.component.html',
  styleUrls: ['./add-etudiant.component.css']
})
export class AddEtudiantComponent implements OnInit, OnDestroy {

  etudiantForm!: FormGroup;
  etudiantSub: Subscription | undefined

  constructor(
    private fb: FormBuilder,
    private etudiantService: EtudiantService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.etudiantForm = this.fb.group({
      id: ['', [Validators.required]],
      numeroEtudiant: ['', [Validators.required, Validators.minLength(3)]],
      nom: ['', [Validators.required, Validators.minLength(3)]],
      prenom: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  onSubmit(): void {
    if (this.etudiantForm.valid) {
      this.etudiantSub = this.etudiantService.addEtudiant(this.etudiantForm.value).subscribe({
        next: () => {
          const toastTrigger = document.getElementById('liveToastBtn')
          const toastLiveExample = document.getElementById('liveToast')

          if (toastTrigger && toastLiveExample) {
            const toastBootstrap = Toast.getOrCreateInstance(toastLiveExample)
            toastBootstrap.show()
          }
          this.etudiantForm.reset(); 
        }
        ,
        error: () => console.log("Error while filling out form !")
      });
    } else {
      this.etudiantForm.markAllAsTouched();
    }
  }

  ngOnDestroy() {
    if (this.etudiantSub) {
      this.etudiantSub.unsubscribe();
    }
  }

  get id() { return this.etudiantForm.get('id'); }
  get numeroEtudiant() { return this.etudiantForm.get('numeroEtudiant'); }
  get nom() { return this.etudiantForm.get('nom'); }
  get prenom() { return this.etudiantForm.get('prenom'); }
}
