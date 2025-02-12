import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { GestionRolesComponent } from './gestion-roles.component';
import { DualActionModalComponent } from '../../assets/dual-action-modal/dual-action-modal.component';
import { EnseignantDtoFiltrePipe } from '../../../pipes/enseignant/enseignantDto-filtre/enseignant-dto-filtre.pipe';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EnseignantDto } from '../../../models/DTOs/enseignant-dto';
import { AdminService } from '../../../services/admin/admin.service';
import { of, throwError } from 'rxjs';

describe('GestionRolesComponent', () => {
  let component: GestionRolesComponent;
  let fixture: ComponentFixture<GestionRolesComponent>;
  let mockAdminService: jasmine.SpyObj<AdminService>;

  const mockEnseignants: EnseignantDto[] = [
    {
      id: 1,
      nom: "test",
      noEnseignant: "12345",
      prenom: "william",
      utilisateurId: "1",
      utilisateur: {
        email: "12345@cegepoutaouais.qc.ca",
        id: "1",
        roles: ["Enseignant", "Admin"],
        userName: "test"
      }
    },
    {
      id: 2,
      nom: "test2",
      noEnseignant: "2",
      prenom: "jean",
      utilisateurId: "2",
      utilisateur: {
        email: "2@cegepoutaouais.qc.ca",
        id: "2",
        roles: ["Enseignant"],
        userName: "test2"
      },
    },
    {
      id: 3,
      nom: "test3",
      noEnseignant: "3",
      prenom: "autre",
      utilisateurId: "3",
      utilisateur: {
        email: "3@cegepoutaouais.qc.ca",
        id: "3",
        roles: ["Enseignant"],
        userName: "test3"
      },
    }
  ]

  beforeEach(async () => {
    mockAdminService = jasmine.createSpyObj('AdminService', ['getEnseignants', 'updateRoleAdministrateurEnseignant']);

    await TestBed.configureTestingModule({
      declarations: [GestionRolesComponent, DualActionModalComponent, EnseignantDtoFiltrePipe],
      imports: [
        FormsModule,
        HttpClientTestingModule
      ],
      providers: [
        { provide: AdminService, useValue: mockAdminService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionRolesComponent);
    component = fixture.componentInstance;

    mockAdminService.getEnseignants.and.returnValue(of(mockEnseignants));

    mockAdminService.updateRoleAdministrateurEnseignant.and.returnValue(of(void 0));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('charge les enseignants à l\'initialisation', () => {
    expect(mockAdminService.getEnseignants).toHaveBeenCalled();
    expect(component.enseignants).toEqual(mockEnseignants);
  });

  it('gère les erreurs lors de l\'accès aux enseignants', fakeAsync(() => {
    mockAdminService.getEnseignants.and.returnValue(throwError(() => new Error('API Error')));
    const consoleSpy = spyOn(console, 'error');

    component.ngOnInit();
    tick();

    expect(consoleSpy).toHaveBeenCalledWith('Error fetching entities', jasmine.any(Error));
  }));

  it('changeRole devrait ajouter ou retirer le rôle administrateur correctement', () => {
    // Utilisateur à tester
    const enseignant = component.enseignants[0]; // Le premier utilisateur

    // Test avant le changement de rôle
    expect(enseignant.utilisateur?.roles.includes('Admin')).toBeTrue(); // Vérifie que l'utilisateur a le rôle administrateur

    // Effectuer un changement de rôle (enlever "administrateur")
    component.changeRole(enseignant, false);
    expect(enseignant.utilisateur?.roles.includes('Admin')).toBeFalse(); // Vérifie que le rôle administrateur a été enlevé

    // Test après le changement de rôle
    // Effectuer à nouveau un changement de rôle (ajouter "administrateur")
    component.changeRole(enseignant, true);
    expect(enseignant.utilisateur?.roles.includes('Admin')).toBeTrue(); // Vérifie que le rôle administrateur a été ajouté à nouveau
  });

  it('should handle error during role change', fakeAsync(() => {
    const enseignant = mockEnseignants[0];
    const consoleSpy = spyOn(console, 'error');
    mockAdminService.updateRoleAdministrateurEnseignant.and.returnValue(
      throwError(() => new Error('Erreur'))
    );

    component.changeRole(enseignant, true);
    tick();

    expect(consoleSpy).toHaveBeenCalledWith(
      'Erreur durant le changement de rôle:',
      jasmine.any(Error)
    );
  }));

  it('devrait appliquer les termes de recherches au enseignants', () => {
    component.enseignantTermeRecherche = 'jean';
    component.refreshEnseignantsFiltre();

    expect(component.enseignantsFiltrer.length).toBe(1);
    expect(component.enseignantsFiltrer[0].prenom).toBe('jean');
  });

  it('ne doit pas changer les rôles des enseignants invalide', () => {
    const invalidEnseignant: EnseignantDto = {
        id: 999,
        utilisateurId: '',
        noEnseignant: '',
        nom: '',
        prenom: ''
    };
    component.changeRole(invalidEnseignant, true);

    expect(mockAdminService.updateRoleAdministrateurEnseignant)
      .not.toHaveBeenCalled();
  });

  it('doit se désabonner à la fin de vie', () => {
    const subscription = component.subscription;
    spyOn(subscription!, 'unsubscribe');

    component.ngOnDestroy();

    expect(subscription?.unsubscribe).toHaveBeenCalled();
  });

  it('doit géré les abonement pas définie à la fin de vie', () => {
    component.subscription = undefined;

    expect(() => component.ngOnDestroy()).not.toThrow();
  });
});
