import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RegistreService } from './registre.service';
import { RegisterDto } from '../../models/auth/register-dto'; // Adjust the path as needed


describe('RegistreService', () => {
  let service: RegistreService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [RegistreService] });

    service = TestBed.inject(RegistreService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should appeler la api et ajouter utilisateur avec succes', () => {
    const mockRegisterDto: RegisterDto = {
      typecompte: "etudiant",
      nom: 'Test',
      prenom: 'User',
      numero: '12345',
      courriel: "12345@cegepoutaouais.qc.ca",
      motDePasse: "Password1!",
      confirmationMotDePasse: "Password1!"
    };

    service.addUsager(mockRegisterDto).subscribe((response) => {
      expect(response).toEqual(mockRegisterDto);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Auth/Register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockRegisterDto);
    req.flush(mockRegisterDto); // Simuler la réponse de l'API
  });

  it('should avoir une erreur', () => {
    const token = 'mockToken';
    const courriel = 'test@cegepoutaouais.qc.ca';

    service.confirmerCourriel(token, courriel).subscribe(
      () => fail('Expected an error, but got a response'),
      (error) => {
        expect(error.status).toBe(404); // Vérifie que le statut d'erreur est bien 404
        expect(error.error).toBe('Not Found'); // Vérifie que le message d'erreur est correct
      }
    );

    // URL encodée attendue
    const expectedUrl = 'https://localhost:7117/api/Auth/ConfirmationCourriel?token=mockToken&courriel=test%40cegepoutaouais.qc.ca';

    const req = httpMock.expectOne(expectedUrl);

    expect(req.request.method).toBe('GET'); // Vérifie que la méthode HTTP est GET
    req.flush('Not Found', { status: 404, statusText: 'Not Found' }); // Simule une erreur HTTP 404
  });

  it('should confirmer courriel avec succes', () => {
    const token = 'mockToken';
    const courriel = 'test@cegepoutaouais.qc.ca';

    service.confirmerCourriel(token, courriel).subscribe((response) => {
      expect(response).toBeTruthy(); // Vérifie que la réponse est correcte
    });

    // URL encodée attendue
    const expectedUrl = 'https://localhost:7117/api/Auth/ConfirmationCourriel?token=mockToken&courriel=test%40cegepoutaouais.qc.ca';

    const req = httpMock.expectOne(expectedUrl);

    expect(req.request.method).toBe('GET'); // Vérifie que la méthode HTTP est GET
    req.flush({ success: true }); // Simule une réponse de succès
  });
});
