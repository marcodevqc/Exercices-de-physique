import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './../../../services/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  templateUrl: './unauthorized.component.html',
  styleUrls: ['./unauthorized.component.css']
})
export class UnauthorizedComponent implements OnInit {
  redirectUrl: string = '/'; // Default login
  userRole: string = '';

  constructor(private router: Router) { }

  ngOnInit(): void {
    const userInfo = AuthService.getUserInfoLocalStorage();
    this.userRole = userInfo.role;

    // Change le redirect avec le role de l'utilisateur
    if (this.userRole === 'Etudiant') {
      this.redirectUrl = '/etudiant';
    } else if (this.userRole === 'Enseignant' || this.userRole === 'Admin') {
      this.redirectUrl = '/enseignant';
    }
  }
}
