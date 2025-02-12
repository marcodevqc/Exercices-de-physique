import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Notification } from '../../models/notification';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  // URL de l'API pour les étudiants
  private apiUrl = "https://localhost:7117/api/Notification";

  constructor(private httpClient: HttpClient) { }


  /**
   * Récuperer la liste des notifications de l'usager connecté
   * @returns Un Observable qui émet un tableau de notifications
   */
  getNotifications(): Observable<Notification[]> {
    return this.httpClient.get<Notification[]>(this.apiUrl, { withCredentials: true });
  }

  /**
   * Marquer une notification comme vue
   */
  MarquerVu(id: number): Observable<void> {
    return this.httpClient.get<void>(`${this.apiUrl}/vu/${id}`, { withCredentials: true });
  }


  /**
   * Ajoute une nouvelle notification en envoyant les donées à l'API
   * @param notification L'objet notification à ajouter
   * @returns Un Observable qui émet la notification ajoutée
   */
  addNotification(notification: Notification): Observable<Notification> {
    return this.httpClient.post<Notification>(this.apiUrl, notification, { withCredentials: true });
  }

  /**
   * Supprime une notification par son ID
   * @param id L'identifiant de la notification à supprimer
   * @returns Un observable vide qui confirme la suppression
   */
  effacerNotification(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

}
