import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RappelActivite } from '../../models/rappelActivite';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class RappelActiviteService {
  private apiUrl = "https://localhost:7117/api/RappelActivite";

  constructor(private http: HttpClient) { }

  getListRappelActivite(): Observable<RappelActivite[]> {
    return this.http.get<RappelActivite[]>(this.apiUrl, { withCredentials: true });
  }

  getListRappelFromActivite(idActivite: number): Observable<RappelActivite[]> {
    return this.http.get<RappelActivite[]>(`${this.apiUrl}/activite?id=${idActivite}`, { withCredentials: true });
  }

  ajouterRappelActivite(rappelActivite: RappelActivite): Observable<RappelActivite> {
    return this.http.post<RappelActivite>(this.apiUrl, rappelActivite, { withCredentials: true });
  }

  modifierRappelActivite(id: number, rappelActivite: RappelActivite): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, rappelActivite, { withCredentials: true });
  }

  supprimerRappelActivite(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }
}
