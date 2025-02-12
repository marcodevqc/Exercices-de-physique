import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { EnseignantDto } from '../../models/DTOs/enseignant-dto';
import { AdminStatistics } from '../../models/admin-statistics';
import { UpdateAdminRoleDto } from '../../models/DTOs/update-admin-role-dto';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  // URL de l'API pour l'admin
  private apiUrl = "https://localhost:7117/api/Admin";

  constructor(private httpClient: HttpClient) { }

  /**
   * Récupère la liste de tous les enseignant et leur rôles depuis l'API.
   * @returns Un Observable qui émet un tableau d'enseignant.
   */
  getEnseignants(): Observable<EnseignantDto[]> {
    return this.httpClient.get<EnseignantDto[]>(`${this.apiUrl}/Enseignants`, { withCredentials: true }).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération des enseignants', error.message);
        return throwError(() => new Error('Erreur lors de la récupération des enseignants'))
      })
    )
  }

  /**
   * Modifie les permission d'un enseignant
   */
  updateRoleAdministrateurEnseignant(requete: UpdateAdminRoleDto): Observable<void> {
    return this.httpClient.post<void>(`${this.apiUrl}/UpdateRole`, requete, {
      withCredentials: true,
    }).pipe(
      catchError((error) => {
        console.error('Erreur durant le changement des permissions', error.message);
        return throwError(() => new Error('Erreur durant le changement des permissions'));
      })
    );
  }

  /**
   * Get les statistiques pour l'admin
   */
  getStatistics(): Observable<AdminStatistics> {
    return this.httpClient.get<AdminStatistics>(`${this.apiUrl}/statistics`, { withCredentials: true })
      .pipe(
        catchError((error) => {
          console.error("Erreur lors de la réception des stats pour l'adminL ", error.message)
          return throwError(() => new Error('Erreur lors de la réception des stats pour l\'admin'));
        })
    );
  }

}
