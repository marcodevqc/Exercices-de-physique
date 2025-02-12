import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ExerciceAjoutBanqueComponent } from './exercice-ajout-banque.component';
import { ExerciceBanqueAccordionComponent } from '../exercice-banque-accordion/exercice-banque-accordion.component';
import { BadgeNumeroterComponent } from '../../assets/badge-numeroter/badge-numeroter.component';
import { ActiviteService } from '../../../services/activite/activite.service';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { GroupeCours } from '../../../models/groupe-cours';
import { Activite } from '../../../models/activite';
import { FormsModule } from '@angular/forms';
import { ExerciceBanqueRecherchePipe } from '../../../pipes/exercice/exercice-banque/exercice-banque-recherche.pipe';

describe('ExerciceAjoutBanqueComponent', () => {
  let component: ExerciceAjoutBanqueComponent;
  let fixture: ComponentFixture<ExerciceAjoutBanqueComponent>;
  let mockExerciceService: jasmine.SpyObj<ExerciceService>;
  let mockActiviteService: jasmine.SpyObj<ActiviteService>;
  let mockGroupeCoursService: jasmine.SpyObj<GroupeCoursService>;
  let mockGroupeCour: GroupeCours = {
    id: 2, nom: 'Habriel', enseignant: undefined, etudiants: undefined, activities: undefined, lien: '', sn: 1, campus: '', code: '', numgroupe: 1, archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
  }
  const mockDataExerciePublique = {
    id: 2,
    titre: "Exercice de Géographie",
    enonce: "Exercice de Géographie",
    demarcheDisponible: true,
    questions: [],
    auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
    activiteId: 0,
    isPublique: true,
    auteur: {
      id: 2, nom: 'Laterreur', prenom: 'Julie',
      noEnseignant: '2'
    }
  }
  const mockActivite: Activite = {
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
  }


  beforeEach(async () => {
    // Creer mock du service exercice
    mockExerciceService = jasmine.createSpyObj('ExerciceService', ['getAllExercicesPubliques'])
    mockGroupeCoursService = jasmine.createSpyObj('GroupeCoursService', ['getGroupeCoursById'])
    mockActiviteService = jasmine.createSpyObj('ActiviteService', ['getActiviteById'])
    // Creer mock du service activite
    // Creer mock du service GroupeCours
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterModule, FormsModule],
      declarations: [ExerciceAjoutBanqueComponent, ExerciceBanqueAccordionComponent, BadgeNumeroterComponent, ExerciceBanqueRecherchePipe],
      providers: [
        { provide: ActiviteService, useValue: mockActiviteService },
        { provide: GroupeCoursService, useValue: mockGroupeCoursService },
        { provide: ExerciceService, useValue: mockExerciceService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({
              get: (id: string) => {
                if (id === 'groupeId') return '2';
                if (id === 'activiteId') return '1';
                return null;
              }
            })
          }
        }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExerciceAjoutBanqueComponent);
    component = fixture.componentInstance;
    mockExerciceService.getAllExercicesPubliques.and.returnValue(of([]))
    mockGroupeCoursService.getGroupeCoursById.and.callFake((id: number) => {
      return of({
        ...mockGroupeCour,
        id
      });
    });
    mockActiviteService.getActiviteById.and.callFake((id: number) => {
      return of({
        ...mockActivite,
        id
      })
    })
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ExerciceService on initialization', () => {
    // Trigger ngOnInit
    component.ngOnInit();
    // Service devrait être appelé
    expect(mockExerciceService.getAllExercicesPubliques).toHaveBeenCalled();
  });

  it('should call ActiviteService on initialization', () => {
    component.ngOnInit();
    expect(mockActiviteService.getActiviteById).toHaveBeenCalled();
  })

  it('should call GroupeCoursService on initialization', () => {
    component.ngOnInit();
    expect(mockGroupeCoursService.getGroupeCoursById).toHaveBeenCalled();
  })

  it('should handle exercice publique data correctly', () => {
    mockExerciceService.getAllExercicesPubliques.and.returnValue(of([mockDataExerciePublique]));
    component.ngOnInit();
    fixture.detectChanges();

    // Check if the component's data is correctly set
    expect(component.liste_exercices).toEqual([mockDataExerciePublique]);
    expect(component.liste_exercices.length).toBe(1);
  });

  it('should fetch the groupcours with id of 2', async () => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    const groupeId = await activatedRoute.paramMap.toPromise().then(params => Number(params?.get('groupeId')));

    mockGroupeCoursService.getGroupeCoursById.and.callFake((id: number) => {
      return of({
        ...mockGroupeCour,
        id
      });
    });

    const result = await mockGroupeCoursService.getGroupeCoursById(groupeId).toPromise();

    expect(result).toEqual(mockGroupeCour);
  });

  it('should fetch the activite with id of 1', async () => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    const activiteId = await activatedRoute.paramMap.toPromise().then(params => Number(params?.get('activiteId')));

    mockActiviteService.getActiviteById.and.callFake((id: number) => {
      return of({
        ...mockActivite,
        id
      });
    });

    const result = await mockActiviteService.getActiviteById(activiteId).toPromise();

    expect(result).toEqual(mockActivite);
  })
});
