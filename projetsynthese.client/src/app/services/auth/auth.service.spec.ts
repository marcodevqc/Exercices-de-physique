import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LoginDto } from '../../models/auth/login-dto';
import { UserInfoDto } from '../../models/auth/user-info-dto';
import { RegisterDto } from '../../models/auth/register-dto';
import { HttpErrorResponse } from '@angular/common/http';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const baseUrl = 'https://localhost:7117/api/Auth';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('devrait permettre la connexion de lutilisateur', () => {
    const loginDto: LoginDto = {
      number: '1234567',
      password: 'TestPass123',
      rememberMe: false
    };
    const mockResponse = 'Login successful';

    service.login(loginDto).subscribe(response => {
      expect(response).toBe(mockResponse);
    });

    const req = httpMock.expectOne(`${baseUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(mockResponse);
  });

  it('devrait obtenir les informations de lutilisateur', () => {
    const mockUserInfo: UserInfoDto = {
      id: '1',
      role: 'enseignant',
      nom: 'Doe',
      prenom: 'John',
      courriel: 'john.doe@test.com'
    };

    service.getUserInfo().subscribe(info => {
      expect(info).toEqual(mockUserInfo);
    });

    const req = httpMock.expectOne(`${baseUrl}/getInfo`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(mockUserInfo);
  });

  it('devrait enregistrer un nouvel utilisateur', () => {
    const registerDto: RegisterDto = {
      typecompte: 'etudiant',
      nom: 'Doe',
      prenom: 'Jane',
      numero: '1234567',
      courriel: 'jane.doe@test.com',
      motDePasse: 'TestPass123',
      confirmationMotDePasse: 'TestPass123'
    };

    service.addUsager(registerDto).subscribe(response => {
      expect(response).toEqual(registerDto);
    });

    const req = httpMock.expectOne(`${baseUrl}/Registre`);
    expect(req.request.method).toBe('POST');
    req.flush(registerDto);
  });

  it('devrait retourner une erreur 401 si la connexion échoue', () => {
    const loginDto: LoginDto = {
      number: '1234567',
      password: 'WrongPass123',
      rememberMe: false
    };

    service.login(loginDto).subscribe({
      next: () => fail('Le test devrait échouer avec une erreur 401'),
      error: (error) => {
        expect(error).toBeInstanceOf(HttpErrorResponse);
        expect(error.status).toBe(401);
        expect(error.statusText).toBe('Unauthorized');
        expect(error.error).toBe('Unauthorized');
      },
    });

    const req = httpMock.expectOne(`${baseUrl}/login`);
    expect(req.request.method).toBe('POST');

    // Simuler une réponse 401 de l'API
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
  });

});
