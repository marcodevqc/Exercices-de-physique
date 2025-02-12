import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { GroupeCours } from '../../models/groupe-cours';

@Injectable({
  providedIn: 'root'
})

export class GroupeCoursService {

  private apiUrl = 'https://localhost:7117/api/GroupeCours';

  constructor(private http: HttpClient) { }

  //permet de recuperer la liste de tout les groupes
  getGroupeCours(): Observable<GroupeCours[]> {
    return this.http.get<GroupeCours[]>(this.apiUrl, { withCredentials: true}).pipe(
      catchError(error => {
        console.error('Error fetching groupecours', error.message);
        return throwError(() => new Error('Failed to fetch groupecours'));
      })
    );
  }

  //permet de recuperer un groupe cours
  getGroupeCoursById(id: number): Observable<GroupeCours> {
    return this.http.get<GroupeCours>(`${this.apiUrl}/${id}/`, { withCredentials: true }).pipe(
      catchError(error => {
        console.error('Error fetching one groupecours', error.message);
        return throwError(() => new Error('Failed to fetch one groupecours'))
      })
    )
  }

  /**
   * Envoyer une groupe cours dans la base de donner pour le creer
   * 
   * @param groupeCours
   * @returns
   */
  creerGroupe(groupeCours: GroupeCours): Observable<GroupeCours> {
    return this.http.post<GroupeCours>(this.apiUrl, groupeCours, { withCredentials: true }).pipe(
      catchError(error => {
        console.error('Erreur lors de la création du groupe', error.message);
        return throwError(() => new Error('Erreur lors de la création du groupe'));
      })
    );
    
  }

  /**
   * Envoyer un groupe cours dans la base de donner pour le modifier
   * 
   * @param groupeCours
   * @returns
   */
  modifierGroupe(groupeCours: GroupeCours): Observable<GroupeCours> {
    return this.http.put<GroupeCours>(`${this.apiUrl}/${groupeCours.id}`, groupeCours, { withCredentials: true }).pipe(
      catchError(error => {
        console.error('Erreur lors de la modification du groupe', error.message);
        return throwError(() => new Error('Erreur lors de la modification du groupe'));
      })
    );
  }

  //** supprime un groupe cours dans la base de donner */
  supprimerGroupe(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true }).pipe(
      catchError(error => {
        console.error('Erreur lors de la suppression du groupe', error.message);
        return throwError(() => new Error('Erreur lors de la suppression du groupe'));
      })
    );
  }

/**
* Récupère la liste des groupes d'un étudiant par l'id de l'étudiant.
* @returns Un Observable qui émet la liste des groupe de l'etudiant.
*/
  getGroupesDeEtudiant(): Observable<GroupeCours[]> {
    return this.http.get<GroupeCours[]>(`${this.apiUrl}/etudiant`, { withCredentials: true });
  }


  getGroupesDeEnseignant(): Observable<GroupeCours[]> {
    return this.http.get<GroupeCours[]>(`${this.apiUrl}/enseignant`, { withCredentials: true });
  }

  /**
   * Demande au serveur de lui donner un code d'invitation 
   */
  genereCodeInvitation(): Observable<string> {
    const code = this.http.get<string>(`${this.apiUrl}/newCode`)
    return code;
  }

  /**
   * Rejoindre un groupe a l'aide du lien d'invitation
   * 
   * @param lien lien du groupe a rejoindre
   * @param id Id de l'etudiant qui rejoint un groupe
   */
  RejoindreGroupe(lien: string): Observable<void> {
    const resultat = this.http.put<void>(`${this.apiUrl}/rejoindre/${lien}`, lien, { withCredentials: true });
    return resultat.pipe(
      catchError(error => { 
        console.error('Erreur rejoindre un groupe : ', error.message);
        return throwError(() => error)
      })
    )
  }

  //gerer l'archivage ou le desarchivage d'un groupe
  archivageGroupe(id: number): Observable<void> {
    const resultat = this.http.patch<void>(`${this.apiUrl}/archivage/${id}`, id, { withCredentials: true });
    return resultat.pipe(
      catchError(error => {
        console.error('Error fetching groupecours', error.message);
        return throwError(() => new Error('Failed to fetch groupecours'));
      })
    );
  }

  //gere le blocage ou le deblochage d'un etudiant
  BlocageEtudiantDeGroupe(id_groupe: number, id_etudiant: number): Observable<void> {
    const resultat = this.http.patch<void>(`${this.apiUrl}/bloquage/${id_groupe}/${id_etudiant}`, id_groupe, { withCredentials: true })
    return resultat.pipe(
      catchError(error => {
        console.error('Erreur avec le blocage d\'un etudiant : ', error.message);
        return throwError(() => new Error('Echec a bloquer ou debloquer un etudiant'))
      })
    );
  }
}
