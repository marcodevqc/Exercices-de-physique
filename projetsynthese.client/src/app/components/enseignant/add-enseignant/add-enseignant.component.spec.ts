/* eslint-disable @typescript-eslint/no-unused-vars */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddEnseignantComponent } from './add-enseignant.component';
import { ReactiveFormsModule } from '@angular/forms'; // Import ReactiveFormsModule
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { of } from 'rxjs';
import { Enseignant } from '../../../models/enseignant';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; // If your component uses routing
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';

describe('AddEnseignantComponent', () => {
  let component: AddEnseignantComponent;
  let fixture: ComponentFixture<AddEnseignantComponent>;
  let enseignantService: EnseignantService;
  const enseignant: Enseignant[] = [
    {
      'id': 1,
      'noEnseignant': '1',
      'nom': 'Dupont',
      'prenom': 'Jean'
    },
    {
      'id': 2,
      'noEnseignant': '2',
      'nom': 'Martin',
      'prenom': 'Paul'
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule, // Include ReactiveFormsModule here
        HttpClientTestingModule,
        RouterTestingModule // If your component uses routing
      ],
      declarations: [AddEnseignantComponent, SucessModalComponent],
      providers: [
        { provide: EnseignantService, useValue: { getEnseignants: () => of(enseignant) } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEnseignantComponent);
    component = fixture.componentInstance;
    enseignantService = TestBed.inject(EnseignantService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


