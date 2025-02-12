/* eslint-disable @typescript-eslint/no-unused-vars */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddEtudiantComponent } from './add-etudiant.component';
import { ReactiveFormsModule } from '@angular/forms'; // Import ReactiveFormsModule
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { of } from 'rxjs';
import { Etudiant } from '../../../models/etudiant';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; // If your component uses routing
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component'; // jsp pk il est en rouge @marc

describe('AddEtudiantComponent', () => {
  let component: AddEtudiantComponent;
  let fixture: ComponentFixture<AddEtudiantComponent>;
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
        ReactiveFormsModule, // Include ReactiveFormsModule here
        HttpClientTestingModule,
        RouterTestingModule // If your component uses routing
      ],
      declarations: [AddEtudiantComponent, SucessModalComponent],
      providers: [
        { provide: EtudiantService, useValue: { getEtudiants: () => of(etudiant) } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEtudiantComponent);
    component = fixture.componentInstance;
    etudiantService = TestBed.inject(EtudiantService);
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


