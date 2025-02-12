import { Component, OnDestroy } from '@angular/core';
import { LoginDto } from '../../../models/auth/login-dto';
import { AuthService } from '../../../services/auth/auth.service';
import { FormGroup, NgModel } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnDestroy {
  public subscriptions: Subscription[] = []

  public login: LoginDto = {
    number: '',
    password: '',
    rememberMe: false
  };

  public numberMessage = '';
  public passwordMessage = '';
  public loginMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onSubmit(): void {
    let validationPass = true;

    // Validation numero
    if (this.login.number === '') {
      this.numberMessage = 'Veillez entrer un numéro.';
      validationPass = false;
    }
    else {
      this.numberMessage = '';
    }

    // Validation mot de passe
    if (this.login.password === '') {
      this.passwordMessage = 'Veillez entrer un mot de passe.';
      validationPass = false;
    }
    else {
      this.passwordMessage = '';
    }

    if (validationPass) {
      this.subscriptions.push(this.authService.login(this.login).subscribe(
        () => {
          this.subscriptions.push(this.authService.getUserInfo().subscribe(
            (response) => {
              localStorage.setItem('userInfo', JSON.stringify(response));

              if (response.role == "Enseignant" || response.role == "Admin") {
                this.router.navigate(['/enseignant']);
              }
              else if (response.role == "Etudiant") {
                this.router.navigate(['/etudiant']);
              }
            },
            (error) => {
              console.error(error); // actualy not loged in
            }));
        },
        (error) => {
          this.loginMessage = error.error;
        }));
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }
}
