import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Activite } from '../../models/activite'

@Injectable({
  providedIn: 'root'
})
export class ActiviteService {

  private apiUrl = 'https://localhost:7117/api/Activite';
  constructor(private http: HttpClient) { }

  getActivite(): Observable<Activite[]> {
    return this.http.get<Activite[]>(this.apiUrl, { withCredentials: true });
  }

  getActiviteById(id: number): Observable<Activite> {
    return this.http.get<Activite>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  ajoutActivite(activite: Activite): Observable<Activite> {
    return this.http.post<Activite>(this.apiUrl, activite, { withCredentials: true });
  }

  cloneActivite(activity: Activite): Observable<Activite> {
    return this.http.post<Activite>(`${this.apiUrl}/clone`, activity, { withCredentials: true });
  }

  modifierActivite(id: number, activite: Activite): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, activite, { withCredentials: true });
  }

  supprimerActivite(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  rendreActivitePublique(id: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/rendre-publique`, null, { withCredentials: true });
  }

  rendreActivitePrivee(id: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/rendre-privee`, null, { withCredentials: true });
  }

  getActiviteByAuteur(enseignantId: string): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.apiUrl}/auteur/${enseignantId}`, { withCredentials: true });
  }

  getAllActivitesPubliques(status: boolean): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.apiUrl}/publique/${status}`, { withCredentials: true });
  }

  getActivitesDeEtudiantAsync(): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.apiUrl}/activites`, { withCredentials: true });
  }

  getPublicOrAuthorActivities(enseignantId: string): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.apiUrl}/publique-ou-auteur/${enseignantId}`, { withCredentials: true });
  }
}
