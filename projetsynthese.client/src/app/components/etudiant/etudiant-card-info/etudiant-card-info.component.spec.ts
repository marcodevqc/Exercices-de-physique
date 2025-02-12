import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EtudiantCardInfoComponent } from './etudiant-card-info.component';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { of } from 'rxjs';
import { Etudiant } from '../../../models/etudiant';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; // Import RouterTestingModule
import { DetailsModalComponent } from '../../assets/details-modal/details-modal.component';
import { DeleteModalComponent } from '../../assets/delete-modal/delete-modal.component';
import { FormsModule } from '@angular/forms';

describe('EtudiantCardInfoComponent', () => {
  let component: EtudiantCardInfoComponent;
  let fixture: ComponentFixture<EtudiantCardInfoComponent>;
  let etudiantService: EtudiantService;
  const etudiant: Etudiant[] = [
    {
      'id': 1,
      'utilisateurId': '0001',
      'numeroEtudiant': '2222',
      'nom': 'Duval',
      'prenom': 'Roger'
    },
    {
      'id': 2,
      'utilisateurId': '0002',
      'numeroEtudiant': '3333',
      'nom': 'Charest',
      'prenom': 'Jean'
    },
    {
      'id': 3,
      'utilisateurId': '0003',
      'numeroEtudiant': '4444',
      'nom': 'George',
      'prenom': 'Jean-jacque'
    },
    {
      'id': 4,
      'utilisateurId': '0004',
      'numeroEtudiant': '5555',
      'nom': 'Toniss',
      'prenom': 'Gigi'
    },
  ]

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        FormsModule
      ],
      declarations: [EtudiantCardInfoComponent,
        DetailsModalComponent, // Declare the modal component
        DeleteModalComponent
      ],
      providers: [
        { provide: EtudiantService, useValue: { getEtudiants: () => of(etudiant) } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EtudiantCardInfoComponent);
    component = fixture.componentInstance;
    etudiantService = TestBed.inject(EtudiantService);
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch and display etudiant', () => {
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.etudiants.length).toBe(4);
    expect(component.etudiants).toEqual(etudiant);
  })

  it('should handle an empty array of etudiants', () => {
    component.etudiants = [];

    fixture.detectChanges();

    expect(component.etudiants.length).toBe(0);
    expect(component.etudiants).toEqual([]);
  })
});


