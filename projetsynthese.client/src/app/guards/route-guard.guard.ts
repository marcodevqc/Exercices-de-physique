import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './../services/auth/auth.service';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export const routeGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data?.['roles'] as string[];

  // Get le user info du localStorage
  const userInfo = AuthService.getUserInfoLocalStorage();

  // Vérifier is le role de l'utilisateur est permis
  if (userInfo.role && allowedRoles?.includes(userInfo.role)) {
    return true; // Access permis
  } else {
    router.navigate(['/unauthorized']); // Access refusé
    return false;
  }
};
