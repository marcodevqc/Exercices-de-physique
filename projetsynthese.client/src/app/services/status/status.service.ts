import { Injectable } from '@angular/core';
import { NombreStats, StatusActivite, StatusExercice } from '../../models/status';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { GroupeStats } from '../../models/groupe-stats'

@Injectable({
  providedIn: 'root'
})
export class StatusService {

  private apiUrl = 'https://localhost:7117/api/Status';
  private statusSubject = new BehaviorSubject<any>(null);
  status$ = this.statusSubject.asObservable();

  constructor(private http: HttpClient) { }

  getActivitesStatus(): Observable<StatusActivite[]> {
    return this.http.get<StatusActivite[]>(`${this.apiUrl}/statusActivites`, { withCredentials: true });
  }

  getActiviteStatus(activiteId: number): Observable<StatusActivite> {
    return this.http.get<StatusActivite>(`${this.apiUrl}/${activiteId}/statusActivite`, { withCredentials: true });
  }

  getExerciceStatus(exerciceId: number): Observable<StatusExercice> {
    return this.http.get<StatusExercice>(`${this.apiUrl}/${exerciceId}/statusExercice`, { withCredentials: true });
  }

  updateStatus(newStatus: StatusActivite) {
    this.statusSubject.next(newStatus);
  }

  getExerciseCountsByStatus(activiteId: number): Observable<NombreStats> {
    return this.http.get<NombreStats>(`${this.apiUrl}/${activiteId}/exerciseCounts`, { withCredentials: true });
  }

  getActivitesStatusEnseignant(): Observable<GroupeStats[]> {
    return this.http.get<GroupeStats[]>(`${this.apiUrl}/statusEnseignant`, { withCredentials: true });
  }

}
