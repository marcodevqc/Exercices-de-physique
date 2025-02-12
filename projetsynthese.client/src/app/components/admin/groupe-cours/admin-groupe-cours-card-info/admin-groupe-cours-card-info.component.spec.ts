import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGroupeCoursCardInfoComponent } from './admin-groupe-cours-card-info.component';
import { RouterModule } from '@angular/router';

describe('AdminGroupeCoursCardInfoComponent', () => {
  let component: AdminGroupeCoursCardInfoComponent;
  let fixture: ComponentFixture<AdminGroupeCoursCardInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminGroupeCoursCardInfoComponent],
      imports: [
        RouterModule.forRoot([]),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminGroupeCoursCardInfoComponent);
    component = fixture.componentInstance;
    component.groupe = {
        id: 1,
        nom: 'Physique 1',
        enseignant: undefined,
        etudiants: [],
        activities: [],
        sn: 1,
        lien: '#354642',
        campus: 'Gabrielle-Roy',
        code: '420-5A4-HU',
      numgroupe: 1,
      archiver: false
      };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
