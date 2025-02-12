import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Exercice } from '../../models/exercice';
import { Observable, throwError } from 'rxjs';
import { Question } from '../../models/question/question';
import { ExerciceQuestionDto } from '../../models/DTOs/exercice-question-dto';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ExerciceService {
  private apiUrl = 'https://localhost:7117/api/Exercice';
  private options = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    }),
    withCredentials: true
  };
  constructor(private http: HttpClient) { }

  /**
   * Récupère la liste de tous les exercices
   * @returns Observable<Exercice[]>
   */
  getExercices(): Observable<Exercice[]> {
    return this.http.get<Exercice[]>(this.apiUrl, this.options).pipe(
      catchError(error => throwError(() => error))
    );
  }

  /**
   * Récupère un exercice spécifique par son id
   * @param id Identifiant de l'exercice
   * @returns Observable<Exercice>
   */
  getExercice(id: number): Observable<Exercice> {
    return this.http.get<Exercice>(`${this.apiUrl}/${id}`, this.options).pipe(
      catchError(error => throwError(() => error))
    );
  }

  /**
   * Ajoute un nouvel exercice
   * @param exercice
   * @param listeQuestions
   * @returns
   */
  ajouterExercice(exercice: Exercice, listeQuestions?: Question[]): Observable<ExerciceQuestionDto> {
    const payload = {
      exercice,
      listeQuestions
    }
    return this.http.post<ExerciceQuestionDto>(this.apiUrl, payload, { withCredentials: true });
  }

  /**
   * Modifie un exercice existant
   * @param id
   * @param exercice
   * @param listeQuestions
   * @returns
   */
  modifierExercice(id: number, exercice: Exercice, listeQuestions?: Question[]): Observable<ExerciceQuestionDto> {
    const payload = {
      exercice,
      listeQuestions
    }
    return this.http.put<ExerciceQuestionDto>(`${this.apiUrl}/${id}`, payload, { withCredentials: true });
  }

  /**
   * Supprime un exercice
   * @param id
   * @returns
   */
  supprimerExercice(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  /**
   * Get exercices by enseignant
   * @param enseignantId
   * @returns
   */
  getExercicesByAuteur(enseignantId: string): Observable<Exercice[]> {
    return this.http.get<Exercice[]>(`${this.apiUrl}/auteur/${enseignantId}`,{ withCredentials: true });
  }

  /**
   * Get all exercices publique
   * @param status
   * @returns
   */
  getAllExercicesPubliques(status:boolean): Observable<Exercice[]> {
    return this.http.get<Exercice[]>(`${this.apiUrl}/publique/${status}`, { withCredentials: true });
  }

  /**
   * Lier un exercice à une activité
   * @param idExercice
   * @param idActivite
   * @returns
   */
  lierExerciceAActivite(idExercice: number, idActivite: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${idExercice}/lier-activite/${idActivite}`,
      null,  // Corps de la requête null
      { withCredentials: true }  // Options de la requête
    );
  }

  /**
   * Dissocier un exercice d'une activité
   * @param idExercice
   * @param idActivite
   * @returns
   */
  detacherExerciceDActivite(idExercice: number, idActivite: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${idExercice}/dissocier-activite/${idActivite}`,
      null,  // Corps de la requête null
      { withCredentials: true }  // Options de la requête
    );
  }

  /**
   * Méthode qui s'occupe d'avoir le prochain numéro a afficher pouyr un exercice selon l'acitivté
   * @param activiteId ID de l'acitivté a avoir le numéro du prochain exercice
   * @returns Observable avec le numéro du prochain exercice
   */
  getProchainNumeroExercice(activiteId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/activite/${activiteId}/prochain-numero`, { withCredentials: true });
  }
}
