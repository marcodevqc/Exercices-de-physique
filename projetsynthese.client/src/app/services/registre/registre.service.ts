import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomEncoder } from "../../components/auth/confirmation-courriel/CustomEncoder";
import { RegisterDto } from '../../models/auth/register-dto';

@Injectable({
  providedIn: 'root'
})
export class RegistreService {
  // URL de l'API pour les étudiants
  private apiUrl = "https://localhost:7117/api/Auth";

  constructor(private httpClient: HttpClient) { }

  addUsager(registre: RegisterDto): Observable<RegisterDto> {
    // Updated to append 'Register' for the correct endpoint
    return this.httpClient.post<RegisterDto>(`${this.apiUrl}/Register`, registre);
  }

  confirmerCourriel(token: string, courriel: string) {
    let params = new HttpParams({ encoder: new CustomEncoder() })
      .append("token", token)
      .append("courriel", courriel);

    return this.httpClient.get(`${this.apiUrl}/ConfirmationCourriel`, { params });
  }
}
