import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GroupeCours } from '../../../models/groupe-cours';
import { GroupeCoursListComponent } from './groupe-cours-list.component';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { GroupeCoursFiltrePipe } from '../../../pipes/groupe-cours/groupe-cours-filtre/groupe-cours-filtre.pipe';
import { FormsModule } from '@angular/forms'; // Pour ngModel
import { By } from '@angular/platform-browser';
import { ClipboardModule } from 'ngx-clipboard';

/**
 * Composant Liste des Groupes de Cours - Tests unitaires
 */
describe('GroupeCoursListComponent', () => {
  let component: GroupeCoursListComponent;
  let fixture: ComponentFixture<GroupeCoursListComponent>;
  let groupeService: GroupeCoursService;
  let spy: jasmine.Spy;

  /**
   * Données représentatives pour les tests
   */
  const mockGroupesCours: GroupeCours[] = [
    {
      id: 1,
      nom: 'Physique 1',
      enseignant: { id: 1, nom: 'Dupont', prenom: 'Jean', noEnseignant: '11111' },
      etudiants: [
        { id: 1, 'utilisateurId': '0001', numeroEtudiant: '1234543', nom: 'Tremblay', prenom: 'Marie' },
        { id: 2, 'utilisateurId': '0002', numeroEtudiant: '5432112', nom: 'Lavoie', prenom: 'Alexandre' }
      ],
      activities: [
        {
            id: 1, nom: 'TP1', description: 'Travail pratique 1', dateEcheance: new Date(), isPublique: true, groupeCoursId: 1,
          auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
            isArchiver: false,
          auteur: {
            id: 0,
            nom: "John Doe",
            prenom: "John",
            noEnseignant: "12345"
          }
        }
      ],
      lien: '123456',
      sn: 1,
      campus: 'Gabrielle-Roy',
      code: 'INF101',
      numgroupe: 1,
      archiver: false, enseignantId: 1, etudiantIdBloquer: new Array<number>
    },
    {
      id: 2,
      nom: 'Physique 2',
      enseignant: { id: 2, nom: 'Martin', prenom: 'Sophie', noEnseignant: '22222' },
      etudiants: [
        { id: 3, 'utilisateurId': '0001', numeroEtudiant: '6789012', nom: 'Pelletier', prenom: 'Julie' }
      ],
      activities: [],
      lien: '654890',
      sn: 2,
      campus: 'Felix LeClerc',
      code: '654321',
      numgroupe: 2,
      archiver: false, enseignantId: 2, etudiantIdBloquer: new Array<number>
    },
  ];

  /**
   * Configuration initiale pour le composant et les services
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule, FormsModule, ClipboardModule], // Ajout de FormsModule pour ngModel
      declarations: [GroupeCoursListComponent, GroupeCoursFiltrePipe],
      providers: [
        { provide: GroupeCoursService, useValue: { getGroupeCours: () => of(mockGroupesCours) } }
      ]
    })
      .compileComponents();
  });

  /**
   * Création de l'instance du composant et injection des dépendances
   */
  beforeEach(() => {
    fixture = TestBed.createComponent(GroupeCoursListComponent);
    component = fixture.componentInstance;
    groupeService = TestBed.inject(GroupeCoursService);

    spy = spyOn(groupeService, 'getGroupeCours').and.returnValue(of(mockGroupesCours));

    fixture.detectChanges();
  });

  /** Vérifie que le composant est créé avec succès */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /** Teste que le service est appelé et que la liste des groupes est récupérée */
  it('should call getGroupeCours and fetch groupes cours on initialization', () => {
    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.groupeCoursList.length).toBe(2);
    expect(component.groupeCoursList).toEqual(mockGroupesCours);
  });

  /** Vérifie que les groupes sont affichés dans le DOM */
  it('should render the groupes cours in the template', () => {
    const compiled = fixture.debugElement.nativeElement;
    expect(compiled.textContent).toContain('Physique 1');
    expect(compiled.textContent).toContain('Physique 2');
  });

});
