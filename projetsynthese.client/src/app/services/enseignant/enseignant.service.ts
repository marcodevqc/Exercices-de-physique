import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Enseignant } from '../../models/enseignant';
import { GroupeCours } from '../../models/groupe-cours';
import { EnseignantDto } from '../../models/DTOs/enseignant-dto';

@Injectable({
  providedIn: 'root'
})
export class EnseignantService {
  // URL de l'API pour les professeurs
  private apiUrl = "https://localhost:7117/api/Enseignant";

  constructor(private httpClient: HttpClient) { }

  /**
   * Récupère la liste de tous les professeurs depuis l'API.
   * @returns Un Observable qui émet un tableau de professeurs.
   */
  getEnseignants(): Observable<Enseignant[]> {
    return this.httpClient.get<Enseignant[]>(this.apiUrl);
  }

  /**
   * Récupère un enseignant spécifique par son ID.
   * @param id L'identifiant de l'étudiant à récupérer.
   * @returns Un Observable qui émet l'étudiant correspondant.
   */
  getEnseignant(id: number): Observable<EnseignantDto> {
    return this.httpClient.get<EnseignantDto>(`${this.apiUrl}/admin/${id}`, { withCredentials: true });
  }

  /**
   * Ajoute un nouveau professeur en envoyant les données à l'API.
   * @param professeur L'objet professeur à ajouter.
   * @returns Un Observable qui émet le professeur ajouté.
   */
  addEnseignant(enseignant: Enseignant): Observable<Enseignant> {
    return this.httpClient.post<Enseignant>(this.apiUrl, enseignant);
  }

  /**
   * Met à jour les informations d'un professeur existant.
   * @param id L'identifiant du professeur à mettre à jour.
   * @param professeur L'objet professeur avec les données mises à jour.
   * @returns Un Observable qui émet le professeur mis à jour.
   */
  updateEnseignant(id: number, enseignant: Enseignant): Observable<Enseignant> {
    return this.httpClient.put<Enseignant>(`${this.apiUrl}/${id}`, enseignant);
  }

  /**
   * Supprime un professeur par son ID.
   * @param id L'identifiant du professeur à supprimer.
   * @returns Un Observable vide qui confirme la suppression.
   */
  deleteEnseignant(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  /**
* Récupère la liste des cours par l'id de l'enseignant.
* @param id L'identifiant de l'enseignant
* @returns Un Observable qui émet l'enseignant correspondant.
*/
  getGroupeCoursEnseignant(id: number): Observable<GroupeCours[]> {
    return this.httpClient.get<GroupeCours[]>(`${this.apiUrl}/GroupesEnseignant/${id}`);
  }

  /**
 * Get confirmation si l'utlisateur est admin
 */
  getisAdmin(): Observable<Boolean> {
    return this.httpClient.get<Boolean>(`${this.apiUrl}/isAdmin`, { withCredentials: true })
      .pipe(
        catchError((error) => {
          console.error("Erreur lors de la réception de la confirmation d'authentification", error.message)
          return throwError(() => new Error('Erreur lors de la réception de la confirmation d\'authentification'));
        })
      );
  }
}
