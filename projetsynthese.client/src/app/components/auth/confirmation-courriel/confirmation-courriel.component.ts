import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { RegistreService } from '../../../services/registre/registre.service';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-confirmation-courriel',
  templateUrl: './confirmation-courriel.component.html',
  styleUrl: './confirmation-courriel.component.css'
})
export class ConfirmationCourrielComponent implements OnInit{
  showSucces: boolean = false;
  showErreur: boolean = false;
  MessageErreur: string = '';
  registreSub: Subscription | undefined;

  constructor(
    private route: ActivatedRoute,
    private registreService: RegistreService
  ) { }

  ngOnInit(): void {
    this.confirmerCourriel();
  }

  confirmerCourriel() {
    const token = this.route.snapshot.queryParams['token'];
    const courriel = this.route.snapshot.queryParams['courriel'];

    this.registreSub = this.registreService.confirmerCourriel(token, courriel)
      .subscribe({
        next: () => this.showSucces = true,
        error: (err: { error: { message: string; }; }) => {
          this.showErreur = true;
          this.MessageErreur = err.error.message || 'Erreur de confirmation de courriel.';
        }
      });
  }

  fermerOnglet(): void {
    window.close();
  }

  ngOnDestroy() {
    if (this.registreSub) {
      this.registreSub.unsubscribe();
    }
  }

}
