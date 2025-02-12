import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { GroupeCoursComponent } from '../groupe-cours/groupe-cours.component'
import { ActivatedRoute } from '@angular/router';


describe('GroupeCoursComponent', () => {
  let component: GroupeCoursComponent;
  let fixture: ComponentFixture<GroupeCoursComponent>;
  let groupeService: jasmine.SpyObj<GroupeCoursService>;


  beforeEach(async () => {
    const groupeServiceSpy = jasmine.createSpyObj('GroupeCoursService', ['getGroupeCoursById']);

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [GroupeCoursComponent],
      providers: [
        { provide: GroupeCoursService, useValue: groupeServiceSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
      
    })
      .compileComponents();
  });


  beforeEach(() => {
    fixture = TestBed.createComponent(GroupeCoursComponent);
    component = fixture.componentInstance;
    groupeService = TestBed.inject(GroupeCoursService) as jasmine.SpyObj<GroupeCoursService>;

    
    groupeService.getGroupeCoursById.and.returnValue(of({
      id: 1, nom: 'Habriel', enseignant: undefined, etudiants: undefined, activities: undefined, lien: '', sn: 1, campus: '', code: '', numgroupe: 1, archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    }));

    fixture.detectChanges();
  });


  it('creation du componant', () => {
    expect(component).toBeTruthy();
  });

  it('charge un groupe au demarrage de la page', () => {
    component.ngOnInit();
    expect(groupeService.getGroupeCoursById).toHaveBeenCalledWith(1);
    expect(component.groupeCours?.nom).toBe('Habriel')
  });

  it('affiche la section etudiant', () => {
    component.showEtudiantsSection();
    expect(component.showEtudiants).toBeTrue();
    expect(component.showActivites).toBeFalse();
  })

  it('affiche la section activite', () => {
    component.showActivitesSection();
    expect(component.showEtudiants).toBeFalse();
    expect(component.showActivites).toBeTrue();
  })

  afterEach(() => {
    component.ngOnDestroy();
  });
});
