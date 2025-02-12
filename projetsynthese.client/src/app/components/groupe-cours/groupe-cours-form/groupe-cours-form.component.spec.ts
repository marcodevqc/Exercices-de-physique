import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { GroupeCours } from '../../../models/groupe-cours';
import { GroupeCoursFormComponent } from './groupe-cours-form.component';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('GroupeCoursFormComponent', () => {
  let component: GroupeCoursFormComponent;
  let fixture: ComponentFixture<GroupeCoursFormComponent>;
  let groupeService: GroupeCoursService;
  let router: Router;

  const activatedRouteStub = {
    snapshot: {
      paramMap: {
        get: (param: string) => '1'
      },
      queryParamMap: {
        get: (param: string) => null
      }
    }
  };

  let groupes_cours: GroupeCours[] = [
    {
      id: 1, nom: 'Habriel', enseignant: undefined, etudiants: undefined, activities: undefined,
      sn: 0, lien: '', campus: '', code: '', numgroupe: 0, archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    },
    {
      id: 2, nom: 'Kimitri', enseignant: undefined, etudiants: undefined, activities: undefined,
      sn: 0, lien: '', campus: '', code: '', numgroupe: 0, archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [GroupeCoursFormComponent, SucessModalComponent],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        {
          provide: GroupeCoursService, useValue: {
            getGroupeCoursById: () => of(groupes_cours[0]), // Simule la récupération du groupe de cours
            creerGroupe: () => of(null), // Simule la création
            modifierGroupe: () => of(null), // Simule la modification
            genereCodeInvitation: () => of('some-link'), // Simule la génération de lien
          }
        }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupeCoursFormComponent);
    component = fixture.componentInstance;
    groupeService = TestBed.inject(GroupeCoursService);
    fixture.detectChanges();
    router = TestBed.inject(Router);
  });


  it('creation du component', () => {
    expect(component).toBeTruthy();
  });

  it('creation d\'un nouveau groupe avec son lien', () => {
    spyOn(groupeService, 'genereCodeInvitation').and.returnValue(of('CR2429')); //c'est pas un vrai code mais un petit easter-egg :)

    //creer le groupe
    component.isEditMode = false;
    component.groupeCoursForm.controls['nom'].setValue('Projet Synthese');
    component.groupeCoursForm.controls['sn'].setValue(3); //equivalent a SN3
    component.groupeCoursForm.controls['campus'].setValue('Gabrielle-Roy');
    component.groupeCoursForm.controls['code'].setValue('420-5A3-HU');
    component.groupeCoursForm.controls['numgroupe'].setValue(1);
    component.groupeCoursForm.controls['lien'].setValue('');
    component.onSubmit();

    //verifie la generation du code
    expect(groupeService.genereCodeInvitation).toHaveBeenCalled();

    //verifie que le groupe est bien creer
    expect(component.successMessage).toBe('Le groupe a bien été créé !');

    //verifier que le lien est bien creer
    expect(component.groupeCoursForm.value.lien).toBe('CR2429');
  });

  it('verifie la redirection', () => {
    const navigateSpy = spyOn(router, 'navigate').and.callThrough();

    component.closeLienModal();

    expect(navigateSpy).toHaveBeenCalledWith(['/enseignant/mesgroupes']);
  });

});
