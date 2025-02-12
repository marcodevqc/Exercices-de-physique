import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EnseignantCardComponent } from './enseignant-card.component';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { DeleteModalComponent } from '../../assets/delete-modal/delete-modal.component';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';
import { DetailsModalComponent } from '../../assets/details-modal/details-modal.component';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';

describe('EnseignantCardComponent', () => {
  let component: EnseignantCardComponent;
  let fixture: ComponentFixture<EnseignantCardComponent>;
  let mockEnseignantService: jasmine.SpyObj<EnseignantService>;

  beforeEach(async () => {
    // Créer un mock ProfesseurService
    mockEnseignantService = jasmine.createSpyObj('EnseignantService', ['getEnseignants']);

    await TestBed.configureTestingModule({
      declarations: [EnseignantCardComponent, DeleteModalComponent, SucessModalComponent, DetailsModalComponent],
      imports: [HttpClientTestingModule, RouterTestingModule, FormsModule],
      providers: [
        { provide: EnseignantService, useValue: mockEnseignantService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EnseignantCardComponent);
    component = fixture.componentInstance;
    // Set up la valeur de retour default 
    mockEnseignantService.getEnseignants.and.returnValue(of([]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call EnseignantService on initialization', () => {
    // Trigger ngOnInit
    component.ngOnInit();
    // Service devrait être appelé
    expect(mockEnseignantService.getEnseignants).toHaveBeenCalled();
  });

  // Test pour voir si les données sont bien handled
  it('should handle enseignants data correctly', () => {
    const mockData = [{ id: 1, nom: 'Enseignant', prenom: 'X', noEnseignant: '1' }];
    mockEnseignantService.getEnseignants.and.returnValue(of(mockData));
    component.ngOnInit();
    fixture.detectChanges();

    // Check if the component's data is correctly set
    expect(component.enseignants).toEqual(mockData);
  });
});
