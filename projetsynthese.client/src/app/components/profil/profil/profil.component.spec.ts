import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ProfilComponent } from './profil.component';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';

describe('ProfilComponent', () => {
  let component: ProfilComponent;
  let fixture: ComponentFixture<ProfilComponent>;
  let etudiantServiceMock: jasmine.SpyObj<EtudiantService>;

  beforeEach(async () => {
    etudiantServiceMock = jasmine.createSpyObj('EtudiantService', ['getEtudiant']);

    // Mock de ActivatedRoute
    const activatedRouteMock = {
      paramMap: of({ get: () => '1' }) // Simule un paramètre 'id' avec la valeur '1'
    };

    await TestBed.configureTestingModule({
      declarations: [ProfilComponent],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: EtudiantService, useValue: etudiantServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Ajoutez d'autres tests pour vérifier le comportement de votre composant
});
