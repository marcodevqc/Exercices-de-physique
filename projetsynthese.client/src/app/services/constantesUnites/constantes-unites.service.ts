import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Variable } from '../../models/variable';
import { Unite } from '../../models/unite';

@Injectable({
  providedIn: 'root'
})

export class ConstantesUnitesService {
  private apiUrlConstantes = "https://localhost:7117/api/Constantes";
  private apiUrlUnites = "https://localhost:7117/api/Unite";
  constructor(private httpClient: HttpClient) { }

  /**
   * prend tout les constantes
   * on ne prend pas juste une constantes a la fois car on ne sais jamais quelle constantes est demande
   * ce n'est pas une chose qu'on demande spécifiquement
   * @returns
   */
  getConstantes(): Observable<Variable[]> {
    return this.httpClient.get<Variable[]>(this.apiUrlConstantes, { withCredentials: true });
  }

  /**
   * permet d'ajouter une constante
   * @param constante le nouveau objet
   * @returns
   */
  addConstante(constante: Variable): Observable<Variable> {
    return this.httpClient.post<Variable>(this.apiUrlConstantes, constante, { withCredentials: true });
  }

  /**
   * permet de modifer une constante
   * @param id id de l'objet
   * @param constante l'objet
   * @returns
   */
  updateConstante(id: number, constante: Variable): Observable<Variable> {
    return this.httpClient.put<Variable>(`${this.apiUrlConstantes}/${id}`, constante, { withCredentials: true });
  }


  deleteConstante(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrlConstantes}/${id}`, { withCredentials: true });
  }


  /**
   * prendre tout les unité
   * on ne prend jamais une unité seulement on veux toujours la liste au complet
   * car on ne sais pas qu'elle unité on a besoin 
   * @returns
   */
  getUnites(): Observable<Unite[]> {
    return this.httpClient.get<Unite[]>(this.apiUrlUnites, { withCredentials: true });
  }

  /**
   * permet d'ajouter une unité
   * @param unite le nouveau objet 
   * @returns
   */
  addUnite(unite: Unite): Observable<Unite> {
    return this.httpClient.post<Unite>(this.apiUrlUnites, unite, { withCredentials: true });
  }
  /**
   * permet de modifier une unité
   * @param id id de l'unite
   * @param unite l'objet
   * @returns 
   */
  updateUnite(id: number, unite: Unite): Observable<Unite> {
    return this.httpClient.put<Unite>(`${this.apiUrlUnites}/${id}`, unite, { withCredentials: true });
  }


  deleteUnite(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrlUnites}/${id}`, { withCredentials: true });
  }
}
