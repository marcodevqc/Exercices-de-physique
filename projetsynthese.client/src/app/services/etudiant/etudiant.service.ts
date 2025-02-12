import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Etudiant } from '../../models/etudiant';
import { GroupeCours } from '../../models/groupe-cours';
import { EtudiantDto } from '../../models/DTOs/etudiant-dto';

@Injectable({
  providedIn: 'root'
})
export class EtudiantService {

  // URL de l'API pour les étudiants
  private apiUrl = "https://localhost:7117/api/Etudiant";

  constructor(private httpClient: HttpClient) { }

  /**
   * Récupère la liste de tous les étudiants depuis l'API.
   * @returns Un Observable qui émet un tableau d'étudiants.
   */
  getEtudiants(): Observable<Etudiant[]> {
    return this.httpClient.get<Etudiant[]>(this.apiUrl);
  }

  /**
   * Récupère un étudiant spécifique par son ID.
   * @param id L'identifiant de l'étudiant à récupérer.
   * @returns Un Observable qui émet l'étudiant correspondant.
   */
  getEtudiant(id: number): Observable<EtudiantDto> {
    return this.httpClient.get<EtudiantDto>(`${this.apiUrl}/admin/${id}`, { withCredentials: true });
  }

  /**
   * Ajoute un nouvel étudiant en envoyant les données à l'API.
   * @param etudiant L'objet étudiant à ajouter.
   * @returns Un Observable qui émet l'étudiant ajouté.
   */
  addEtudiant(etudiant: Etudiant): Observable<Etudiant> {
    return this.httpClient.post<Etudiant>(this.apiUrl, etudiant);
  }

  /**
   * Met à jour les informations d'un étudiant existant.
   * @param id L'identifiant de l'étudiant à mettre à jour.
   * @param etudiant L'objet étudiant avec les données mises à jour.
   * @returns Un Observable qui émet l'étudiant mis à jour.
   */
  updateEtudiant(id: number, etudiant: Etudiant): Observable<Etudiant> {
    return this.httpClient.put<Etudiant>(`${this.apiUrl}/${id}`, etudiant);
  }

  /**
   * Supprime un étudiant par son ID.
   * @param id L'identifiant de l'étudiant à supprimer.
   * @returns Un Observable vide qui confirme la suppression.
   */
  deleteEtudiant(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  /**
 * Récupère la liste des cours par l'id de l'étudiant.
 * @param id L'identifiant de l'étudiant
 * @returns Un Observable qui émet l'étudiant correspondant.
 */
  getGroupeCoursEtudiant(id: number): Observable<GroupeCours[]> {
    return this.httpClient.get<GroupeCours[]>(`${this.apiUrl}/Groupesetudiant/${id}`);
  }
}
