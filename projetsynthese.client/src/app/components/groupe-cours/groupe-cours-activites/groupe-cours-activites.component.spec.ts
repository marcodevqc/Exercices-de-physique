import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupeCoursActivitesComponent } from './groupe-cours-activites.component';
import { ActivatedRoute } from '@angular/router';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActiviteAjoutAccordionComponent } from '../../activite/activite-ajout-accordion/activite-ajout-accordion.component';
import { ExerciceCarteComponent } from '../../exercice/exercice-carte/exercice-carte.component';
import { of } from 'rxjs';
import { AjoutActivitePipe } from '../../../pipes/groupe-cours/ajout-activite/ajout-activite.pipe';
import { FormsModule } from '@angular/forms';

describe('GroupeCoursActivitesComponent', () => {
  let component: GroupeCoursActivitesComponent;
  let fixture: ComponentFixture<GroupeCoursActivitesComponent>;
  let mockGroupeCoursService: jasmine.SpyObj<GroupeCoursService>;
  const activatedRouteStub = {
    snapshot: {
      paramMap: {
        get: (param: string) => '1'
      }
    }
  };

  beforeEach(async () => {
    // Create a mock GroupeCoursService
    mockGroupeCoursService = jasmine.createSpyObj('GroupeCoursService', ['getGroupeCours', 'getGroupeCoursById']);

    await TestBed.configureTestingModule({
      declarations: [
        GroupeCoursActivitesComponent,
        ActiviteAjoutAccordionComponent,
        ExerciceCarteComponent,
        AjoutActivitePipe,
      ],
      imports: [HttpClientTestingModule, RouterTestingModule, FormsModule],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: GroupeCoursService, useValue: mockGroupeCoursService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    // Set up default return values for the mock service
    mockGroupeCoursService.getGroupeCours.and.returnValue(of([]));
    mockGroupeCoursService.getGroupeCoursById.and.returnValue(
      of({
        id: 1,
        nom: 'Groupe Cours Test',
        sn: 1,
        lien: 'https://lien.test.com',
        campus: 'Gab roy',
        code: '00000',
        numgroupe: 1,
        archiver: false,
        enseignantId: 0,
        etudiantIdBloquer: new Array<number>
      })
    );
    fixture = TestBed.createComponent(GroupeCoursActivitesComponent);
    component = fixture.componentInstance;
    component.groupeCoursId = 1;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
