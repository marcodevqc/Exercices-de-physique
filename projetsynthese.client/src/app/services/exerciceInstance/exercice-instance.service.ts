import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ExerciceInstance } from '../../models/exercice-instance';
import { ReponseUtilisateur } from '../../models/reponse-utilisateur';

@Injectable({
  providedIn: 'root'
})
export class ExerciceInstanceService {
  private apiUrl = 'https://localhost:7117/api/ExerciceInstance';
  constructor(private http: HttpClient) { }

  getExerciceOrGenerate(id: number, nouvelleInstance: boolean): Observable<ExerciceInstance> {
    return this.http.get<ExerciceInstance>(`${this.apiUrl}/exercice/${id}`, {
      params: {
        nouvelleInstance: nouvelleInstance.toString()
      },
      withCredentials: true
    });
  }

  getExerciceGenerate(id: number): Observable<ExerciceInstance> {
    return this.http.get<ExerciceInstance>(`${this.apiUrl}/exerciceinstance/${id}`, { withCredentials: true });
  }

  repondreQuestion(exerciceInstanceId: number, questionId: number, reponses: string[]): Observable<ReponseUtilisateur[]> {
    return this.http.post<ReponseUtilisateur[]>(`${this.apiUrl}/repondre/${exerciceInstanceId}/${questionId}`, reponses, { withCredentials: true });
  }

  getReponsesUtilisateur(idExercice: number, idQuestion: number): Observable<ReponseUtilisateur[]> {
    return this.http.get<ReponseUtilisateur[]>(`${this.apiUrl}/${idExercice}/${idQuestion}`, { withCredentials: true });
  }
}
