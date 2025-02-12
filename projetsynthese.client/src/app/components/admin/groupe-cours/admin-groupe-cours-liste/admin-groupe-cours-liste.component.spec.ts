import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminGroupeCoursListeComponent } from './admin-groupe-cours-liste.component';
import { AdminGroupeCoursCardInfoComponent } from '../admin-groupe-cours-card-info/admin-groupe-cours-card-info.component';
import { GroupeCoursService } from '../../../../services/groupe-cours/groupe-cours.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { of, throwError } from 'rxjs';
import { GroupeCours } from '../../../../models/groupe-cours';

describe('AdminGroupeCoursListeComponent', () => {
  let component: AdminGroupeCoursListeComponent;
  let fixture: ComponentFixture<AdminGroupeCoursListeComponent>;
  let mockGroupeCoursService: jasmine.SpyObj<GroupeCoursService>;

  const groupes_cours: GroupeCours[] = [
    {
      id: 1,
      nom: 'TEST',
      enseignant: undefined,
      etudiants: undefined,
      activities: undefined,
      lien: '',
      sn: 1,
      campus: '',
      code: '',
      numgroupe: 1,
      archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    },
    {
      id: 2,
      nom: 'TEST 2',
      enseignant: undefined,
      etudiants: undefined,
      activities: undefined,
      lien: '',
      sn: 2,
      campus: '',
      code: '',
      numgroupe: 2,
      archiver: false, enseignantId: 0, etudiantIdBloquer: new Array<number>
    },
  ];

  beforeEach(async () => {
    mockGroupeCoursService = jasmine.createSpyObj('GroupeCoursService', ['getGroupeCours']);

    await TestBed.configureTestingModule({
      declarations: [AdminGroupeCoursListeComponent, AdminGroupeCoursCardInfoComponent],
      imports: [HttpClientTestingModule, RouterTestingModule, FormsModule, NgbModule],
      providers: [
        { provide: GroupeCoursService, useValue: mockGroupeCoursService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminGroupeCoursListeComponent);
    component = fixture.componentInstance;
    mockGroupeCoursService.getGroupeCours.and.returnValue(of(groupes_cours)); // Mock service return value
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch group courses on init', () => {
    component.ngOnInit();
    expect(mockGroupeCoursService.getGroupeCours).toHaveBeenCalled();
    expect(component.groupeCoursList).toEqual(groupes_cours);
  });
});
