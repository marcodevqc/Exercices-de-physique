import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CsrfService {
  private apiUrl = "https://localhost:7117/api/Csrf"

  constructor(private httpClient: HttpClient) { }

  /**
   * Fait une requête vide pour recevoir les nouveau cookie csrf
   */
  refreshCsrf() {
    return this.httpClient.get(this.apiUrl, {
      withCredentials: true,
      observe: 'response'
    });
  }
}
