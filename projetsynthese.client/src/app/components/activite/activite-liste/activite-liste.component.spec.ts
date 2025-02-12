import { ComponentFixture, inject, TestBed } from '@angular/core/testing';

import { ActiviteListeComponent } from './activite-liste.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActiviteService } from '../../../services/activite/activite.service';
import { StatusService } from '../../../services/status/status.service';
import { Router } from '@angular/router';
import { Activite } from '../../../models/activite';
import { of } from 'rxjs';

describe('ActiviteListeComponent', () => {
  let component: ActiviteListeComponent;
  let fixture: ComponentFixture<ActiviteListeComponent>;
  let activiteServiceSpy: jasmine.SpyObj<ActiviteService>;
  let statusServiceSpy: jasmine.SpyObj<StatusService>;
  let router: Router;

  beforeEach(async () => {
    // Création des spies pour les services avec des retours d'observables simulés
    activiteServiceSpy = jasmine.createSpyObj('ActiviteService', ['getActivite']);
    statusServiceSpy = jasmine.createSpyObj('StatusService', ['getActivitesStatus']);


    // Use the mock activities in your initialization phase
    const mockActivites: Activite[] = [
      {
        id: 1,
        nom: 'Physique nucléaire',
        description: 'Activité qui permet aux étudiants d\'exercer leurs nouvelles connaissances',
        datePublication: new Date('2024-10-01'),
        dateEcheance: new Date('2024-10-15'),
        auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isPublique: true,
        isArchiver: false
      },
      {
        id: 2,
        nom: 'Le lois de l\'éléctromagnetisme',
        description: 'L\'éléctromagnetisme en action',
        datePublication: new Date('2024-11-07'),
        dateEcheance: new Date('2024-11-08'),
        auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isPublique: false,
        isArchiver: false
      }
    ];
   
    activiteServiceSpy.getActivite.and.returnValue(of(mockActivites));
    statusServiceSpy.getActivitesStatus.and.returnValue(of([]));



    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      declarations: [ActiviteListeComponent],
      providers: [
        { provide: ActiviteService, useValue: activiteServiceSpy },
        { provide: StatusService, useValue: statusServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ActiviteListeComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    fixture.detectChanges(); 
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('devrait filtrer les activités selon des critères', () => {
    // Initialise `activites` avec des données factices pour tester le filtrage
    component.activites = [
      {
        id: 1,
        nom: 'Physique nucléaire',
        description: 'Activité qui permet aux étudiants d\'exercer leurs nouvelles connaissances',
        datePublication: new Date('2024-10-01'),
        dateEcheance: new Date('2024-10-15'),
        auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isPublique: true,
        isArchiver: false
      },
      {
        id: 2,
        nom: 'Le lois de l\'éléctromagnetisme',
        description: 'L\'éléctromagnetisme en action',
        datePublication: new Date('2024-11-07'),
        dateEcheance: new Date('2024-11-08'),
        auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isPublique: false,
        isArchiver: false
      },
      {
        id: 3,
        nom: 'Les vecteurs',
        description: 'Les vecteurs en actions',
        datePublication: new Date('2024-12-07'),
        dateEcheance: new Date('2024-11-08'),
        auteurEnseignantId: "02c5236d-ca42-48f6-9ea1-c57d11c46604",
        isPublique: false,
        isArchiver: false
      }
    ];
    // Appelle la méthode de filtrage 
    component.filterActivites();

    // Le test est censé retourner le nombre d'exercices publiés
    expect(component.filteredActivites.length).toBe(3); 
  });


  it('devrait retourner true si la date est dans le passé', () => {
    const datePassée = new Date(component.now.getTime() - 86400000); // 1 jour dans le passé
    expect(component.isDateInPast(datePassée)).toBeTrue();
  });


  it('devrait extraire correctement le jour et l\'heure d\'une date', () => {
    const date = new Date('2023-11-11T15:30:00Z'); // Spécifie l'heure en UTC
    const [jour, heure] = component.splitDateAndTime(date);
    expect(jour).toBe('2023-11-11');
    expect(heure).toBe('15:30:00');
  });


  it('devrait retourner true si la date d\'échéance est dans le passé', () => {
    const datePassée = new Date(component.now.getTime() - 86400000); // 1 jour dans le passé
    expect(component.isDateEcheanceInPast(datePassée)).toBeTrue();
  });


});
