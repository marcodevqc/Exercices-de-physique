import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RegisterComponent } from './register.component';
import { RouterTestingModule } from '@angular/router/testing';
import { RegistreService } from '../../../services/registre/registre.service';
import { of } from 'rxjs';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let registreService: jasmine.SpyObj<RegistreService>;

  beforeEach(async () => {
    // Créer un spy sur le service RegistreService
    const mockRegistreService = jasmine.createSpyObj('RegistreService', ['addUsager']);
    // Simuler le retour de la méthode addUsager
    mockRegistreService.addUsager.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        RouterTestingModule
      ],
      declarations: [RegisterComponent],
      providers: [
        { provide: RegistreService, useValue: mockRegistreService } // Fournir le mock du service
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    registreService = TestBed.inject(RegistreService) as jasmine.SpyObj<RegistreService>; // Injecter le mock du service
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should avoir une form invalide quand les champs sont vides', () => {
    expect(component.RegistreForm.valid).toBeFalsy();
  });

  it('should avoir une form valide quand les champs sont bien remplis', () => {
    component.RegistreForm.controls['nom'].setValue('John');
    component.RegistreForm.controls['prenom'].setValue('Doe');
    component.RegistreForm.controls['numero'].setValue('1234567');
    component.RegistreForm.controls['courriel'].setValue('1234567@cegepoutaouais.qc.ca');
    component.RegistreForm.controls['motDePasse'].setValue('Password1!');
    component.RegistreForm.controls['confirmationMotDePasse'].setValue('Password1!');

    expect(component.RegistreForm.valid).toBeTruthy();
  });

  it('should appeler le service quand le form est valide et on lance onSubmit', () => {
    // Remplir le formulaire avec des valeurs valides
    component.RegistreForm.controls['nom'].setValue('John');
    component.RegistreForm.controls['prenom'].setValue('Doe');
    component.RegistreForm.controls['numero'].setValue('1234567');
    component.RegistreForm.controls['courriel'].setValue('1234567@cegepoutaouais.qc.ca');
    component.RegistreForm.controls['motDePasse'].setValue('Password1!');
    component.RegistreForm.controls['confirmationMotDePasse'].setValue('Password1!');

    // Appeler la méthode onSubmit
    component.onSubmit();

    // Vérifier que la méthode addUsager du service est appelée
    expect(registreService.addUsager).toHaveBeenCalled();
  });
});
