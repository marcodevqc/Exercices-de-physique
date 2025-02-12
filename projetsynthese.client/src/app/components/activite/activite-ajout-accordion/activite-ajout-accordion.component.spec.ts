import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiviteAjoutAccordionComponent } from './activite-ajout-accordion.component';
import { ExerciceCarteComponent } from '../../exercice/exercice-carte/exercice-carte.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of, ReplaySubject } from 'rxjs';
import { ExerciceService } from '../../../services/exercice/exercice.service';
import { Activite } from '../../../models/activite';
import { BadgeNumeroterComponent } from '../../assets/badge-numeroter/badge-numeroter.component'

describe('ActiviteAjoutAccordionComponent', () => {
  let component: ActiviteAjoutAccordionComponent;
  let fixture: ComponentFixture<ActiviteAjoutAccordionComponent>;
  let mockExerciceService: jasmine.SpyObj<ExerciceService>;
  let route: ActivatedRoute;
  let urlSubject: ReplaySubject<any>;

  beforeEach(async () => {
    urlSubject = new ReplaySubject(1);
    mockExerciceService = jasmine.createSpyObj('ExerciceService', ['getExercices']);
    await TestBed.configureTestingModule({
      declarations: [ActiviteAjoutAccordionComponent, ExerciceCarteComponent, BadgeNumeroterComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        {
          provide: ExerciceService,
          useValue: mockExerciceService
        },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({ get: (key: string) => '1' }), // Mock ActivatedRoute
            url: urlSubject.asObservable()
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiviteAjoutAccordionComponent);
    component = fixture.componentInstance;
    component.activite = { id: 1 } as Activite; //creer une activiter fictive
    mockExerciceService.getExercices.and.returnValue(of([]));
    fixture.detectChanges();
    route = TestBed.inject(ActivatedRoute);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
