import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiviteAjoutGroupeComponent } from './activite-ajout-groupe.component';
import { ActivatedRoute } from '@angular/router';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';

describe('ActiviteAjoutGroupeComponent', () => {
  let component: ActiviteAjoutGroupeComponent;
  let fixture: ComponentFixture<ActiviteAjoutGroupeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiviteAjoutGroupeComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ReactiveFormsModule
      ],
      providers: [
        GroupeCoursService,
        FormBuilder,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => {
                  if (key === 'groupeId') {
                    return '1'; // Mocked groupeId
                  }
                  if (key === 'activiteId') {
                    return '2'; // Mocked activiteId
                  }
                  return null;
                }
              },
              queryParamMap: {
                get: (key: string) => {
                  return null;
                }
              }
            }
          }
        }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ActiviteAjoutGroupeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a valid form with controls for nom and description', () => {
    expect(component.activityForm.contains('nom')).toBeTruthy();
    expect(component.activityForm.contains('description')).toBeTruthy();
  });

  it('should make nom control required and validate whitespace', () => {
    const nomControl = component.activityForm.get('nom');
    expect(nomControl).toBeTruthy()
    nomControl?.setValue('');
    expect(nomControl?.valid).toBeFalsy();
    nomControl?.setValue('   ');
    expect(nomControl?.valid).toBeFalsy();
  });

  it('should make description control required and validate whitespace', () => {
    const descriptionControl = component.activityForm.get('description');
    expect(descriptionControl).toBeTruthy();
    descriptionControl?.setValue('');
    expect(descriptionControl?.valid).toBeFalsy();
    descriptionControl?.setValue('   ');
    expect(descriptionControl?.valid).toBeFalsy();
  });

  it('should submit the form if valid', () => {
    const nomControl = component.activityForm.get('nom');
    const descriptionControl = component.activityForm.get('description');
    expect(nomControl).toBeTruthy();
    expect(descriptionControl).toBeTruthy();

    nomControl?.setValue('Test Activity');
    descriptionControl?.setValue('Valid description');

    spyOn(component, 'submitActivite');

    // Soummission du formulaire
    const submitButton = fixture.debugElement.query(By.css('button[type="submit"]')).nativeElement;
    submitButton.click();

    fixture.detectChanges();

    expect(component.submitActivite).toHaveBeenCalled();
  });

  it('should display error messages when form is invalid', () => {
    const nomControl = component.activityForm.get('nom');
    const descriptionControl = component.activityForm.get('description');

    nomControl?.setValue('');
    descriptionControl?.setValue('');

    nomControl?.markAsTouched();
    descriptionControl?.markAsTouched();

    fixture.detectChanges();

    const nomRequiredError = fixture.debugElement.query(By.css('#nom-required'));
    const nomMinlengthError = fixture.debugElement.query(By.css('#nom-minlength'));
    const nomWhitespaceError = fixture.debugElement.query(By.css('#nom-whitespace'));

    const descriptionRequiredError = fixture.debugElement.query(By.css('#description-required'));
    const descriptionMinlengthError = fixture.debugElement.query(By.css('#description-minlength'));
    const descriptionWhitespaceError = fixture.debugElement.query(By.css('#description-whitespace'));

    // Verifier si les bons messages d'erreurs sont affichés
    expect(nomRequiredError).toBeTruthy();
    expect(nomMinlengthError).toBeFalsy();
    expect(nomWhitespaceError).toBeFalsy(); 

    expect(descriptionRequiredError).toBeTruthy();
    expect(descriptionMinlengthError).toBeFalsy();
    expect(descriptionWhitespaceError).toBeFalsy();
  });

});
