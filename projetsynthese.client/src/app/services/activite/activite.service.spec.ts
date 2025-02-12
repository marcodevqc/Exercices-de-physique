import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActiviteService } from './activite.service'; // Ajustez le chemin si nécessaire
import { Activite } from '../../models/activite'; // Ajustez le chemin si nécessaire

describe('ActiviteService', () => {
  let service: ActiviteService;
  let httpMock: HttpTestingController;

  // Données simulées
  const mockActivites: Activite[] = [
    {
        id: 1,
        nom: "Introduction to Programming",
        description: "Learn the basics of programming and problem-solving.",
        exercices: [],
        isPublique: false,
      auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
      isArchiver: false,
      auteur: {
        id: 0,
        nom: "John Doe",
        prenom: "John",
        noEnseignant: "12345"
      }
    },
    {
        id: 2,
        nom: "Algorithms and Data Structures",
        description: "Explore fundamental algorithms and data structures.",
        exercices: [],
        isPublique: false,
      auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isArchiver: false,
      auteur: {
        id: 0,
        nom: "John Doe",
        prenom: "John",
        noEnseignant: "12345"
      }
    },
    {
        id: 3,
        nom: "Web Development Fundamentals",
        description: "Learn the basics of building web applications.",
        exercices: [],
        isPublique: false,
      auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isArchiver: false,
      auteur: {
        id: 0,
        nom: "John Doe",
        prenom: "John",
        noEnseignant: "12345"
      }
    },
    {
        id: 4,
        nom: "Database Fundamentals",
        description: "Explore the basics of database management and SQL.",
        exercices: [],
        isPublique: false,
      auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isArchiver: false,
      auteur: {
        id: 0,
        nom: "John Doe",
        prenom: "John",
        noEnseignant: "12345"
      }
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ActiviteService]
    });
    service = TestBed.inject(ActiviteService);
    httpMock = TestBed.inject(HttpTestingController);

    // Assurez-vous que l'URL de l'API correspond à l'URL réelle du service (sensible à la casse)
    service['apiUrl'] = 'https://localhost:7117/api/Activite';
  });

  afterEach(() => {
    httpMock.verify(); // Assurez-vous qu'aucune requête HTTP en attente n'est laissée
  });

  it('devrait être créé', () => {
    expect(service).toBeTruthy();
  });

  it('getActivite devrait retourner la liste des activités', () => {
    service.getActivite().subscribe((data: Activite[]) => {
      expect(data).toEqual(mockActivites);
    });

    // Utilisez la casse correcte pour l'URL de l'API ('Activite')
    const req = httpMock.expectOne('https://localhost:7117/api/Activite');
    expect(req.request.method).toBe('GET');
    req.flush(mockActivites); // Simuler la réponse
  });

  it('getActiviteById devrait retourner une activité spécifique', () => {
    const id = 1;
    const mockActivite = mockActivites[0];

    service.getActiviteById(id).subscribe((data: Activite) => {
      expect(data).toEqual(mockActivite);
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Activite/${id}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockActivite); // Simuler la réponse
  });

  it('ajoutActivite devrait ajouter une nouvelle activité', () => {
    const newActivite: Activite = {
        id: 3,
        nom: "Nouvelle Activité",
        description: "Ceci est une nouvelle activité",
        exercices: [],
        isPublique: false,
      auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isArchiver: false,
        auteur: {
          id: 0,
          nom: "John Doe",
          prenom: "John",
          noEnseignant: "12345"
        }
    };

    service.ajoutActivite(newActivite).subscribe((data: Activite) => {
      expect(data).toEqual(newActivite);
    });

    const req = httpMock.expectOne('https://localhost:7117/api/Activite');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newActivite);
    req.flush(newActivite); // Simuler la réponse
  });

  it('modifierActivite devrait mettre à jour une activité existante', () => {
    const updatedActivite: Activite = { ...mockActivites[0], nom: 'Activité Mise à Jour' };

    service.modifierActivite(updatedActivite.id, updatedActivite).subscribe(() => {
      expect().nothing(); // Nous n'attendons pas de corps de réponse
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Activite/${updatedActivite.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedActivite);
    req.flush(null); // Simuler une réponse vide
  });

  it('supprimerActivite devrait supprimer une activité', () => {
    const id = 1;

    service.supprimerActivite(id).subscribe(() => {
      expect().nothing(); // Aucun corps de réponse attendu
    });

    const req = httpMock.expectOne(`https://localhost:7117/api/Activite/${id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); // Simuler une réponse vide
  });

  it('rendreActivitePublique devrait faire une requête POST à l\'URL correcte', () => {
    const id = 1;

    service.rendreActivitePublique(id).subscribe(response => {
      expect(response).toBeNull(); // Attendre null car nous simulons une réponse null
    });

    const req = httpMock.expectOne(`${service['apiUrl']}/${id}/rendre-publique`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull(); // Assurez-vous que le corps est null
    req.flush(null); // Simuler une réponse null
  });

  it('rendreActivitePrivee devrait faire une requête POST à l\'URL correcte', () => {
    const id = 1;

    service.rendreActivitePrivee(id).subscribe(response => {
      expect(response).toBeNull(); // Attendre null car nous simulons une réponse null
    });

    const req = httpMock.expectOne(`${service['apiUrl']}/${id}/rendre-privee`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull(); // Assurez-vous que le corps est null
    req.flush(null); // Simuler une réponse null
  });

  it('cloneActivite devrait cloner une activité et retourner la copie', () => {
    const activityToClone: Activite = mockActivites[0]; // L'activité à cloner
    const clonedActivity: Activite = { ...activityToClone, id: 5 }; // La copie de l'activité avec un nouvel ID

    // Appelez la méthode cloneActivite
    service.cloneActivite(activityToClone).subscribe((data: Activite) => {
      expect(data).toEqual(clonedActivity); // Vérifiez que l'activité clonée correspond à la réponse
    });

    // Attendez-vous à ce qu'une requête POST soit envoyée à l'URL de clonage
    const req = httpMock.expectOne('https://localhost:7117/api/Activite/clone');
    expect(req.request.method).toBe('POST'); // Vérifiez que la méthode HTTP est bien POST
    expect(req.request.body).toEqual(activityToClone); // Vérifiez que l'objet envoyé correspond à l'activité à cloner
    req.flush(clonedActivity); // Simulez la réponse du serveur avec l'activité clonée
  });
});
