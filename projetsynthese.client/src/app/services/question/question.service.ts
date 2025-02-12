import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Question } from '../../models/question/question';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {

  public apiUrl = "https://localhost:7117/api/Question";

  constructor(private http: HttpClient) { }

  getQuestions(): Observable<Question[]> {
    return this.http.get<Question[]>(this.apiUrl);
  }

  getQuestion(id: number): Observable<Question> {
    return this.http.get<Question>(`${this.apiUrl}/${id}`);
  }

  ajouterQuestion(question: Question): Observable<Question> {
    return this.http.post<Question>(this.apiUrl, question, { withCredentials: true });
  }

  modifierQuestion(id: number, question: Question): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, question, { withCredentials: true });
  }

  supprimerQuestion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }
}
