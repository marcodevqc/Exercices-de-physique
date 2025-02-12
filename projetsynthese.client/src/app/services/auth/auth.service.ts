import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RegisterDto } from '../../models/auth/register-dto';
import { LoginDto } from '../../models/auth/login-dto';
import { UserInfoDto } from '../../models/auth/user-info-dto';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = "https://localhost:7117/api/Auth"

  private apiLoginUrl = this.apiUrl + "/login";
  private apiGetInfoUrl = this.apiUrl + "/getInfo";

  private apiLogoutUrl = this.apiUrl + "/logout";
  private apiRegisterUrl = this.apiUrl + "/Registre";

  constructor(private httpClient: HttpClient) { }

  /**
   * Utiliser pour se connecter a l'api
   * Si succes crée un cookie qui identifie l'utilisateur
   *
   * pour envoyer le cookie dans une requete ajouter le parametre "withCredentials: true" comme si dessous
   * @param login { numero : string, password : string, rememberMe : bool }
   * @returns
   */
  login(login: LoginDto): Observable<string> {
    return this.httpClient.post(this.apiLoginUrl, login, { responseType: 'text', withCredentials: true });
  }

  /**
   * Utilise le cookie de connexion pour récuperer une liste d'information sur l'utilisateur connecter dans l'api
   * @returns
   */
  getUserInfo(): Observable<UserInfoDto> {
    return this.httpClient.get<UserInfoDto>(this.apiGetInfoUrl, { withCredentials: true });
  }

  /**
   * Récupere le userInfo dans localStorage json et le converti en objet UserInfoDto et le retourne
   * @returns
   */
  static getUserInfoLocalStorage(): UserInfoDto {
    return JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfoDto;
  }

  /**
   * Utilise le cookie de connexion pour fermer la session de l'utilisateur connecter
   * @returns
   */
  logout(): Observable<void> {
    localStorage.removeItem('userInfo');
    return this.httpClient.get<void>(this.apiLogoutUrl, { withCredentials: true });
  }

  /**
   * 
   * @param registre
   * @returns
   */
  addUsager(registre: RegisterDto): Observable<RegisterDto> {
    return this.httpClient.post<RegisterDto>(this.apiRegisterUrl, registre);
  }
}
