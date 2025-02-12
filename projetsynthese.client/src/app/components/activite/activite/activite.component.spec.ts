import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiviteComponent } from './activite.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ExerciceComponent } from '../../exercice/exercice/exercice.component'
import { QuestionListeComponent } from '../../question/question-liste/question-liste.component'
import { ActiviteService } from '../../../services/activite/activite.service';
import { DualActionModalComponent } from '../../assets/dual-action-modal/dual-action-modal.component';
import { ImageModalComponent } from '../../assets/image-modal/image-modal.component';

describe('ActiviteComponent', () => {
  let component: ActiviteComponent;
  let fixture: ComponentFixture<ActiviteComponent>;
  let mockActiviteService: jasmine.SpyObj<ActiviteService>;

  beforeEach(async () => {
    // Créer un mock ActiviteService
    mockActiviteService = jasmine.createSpyObj('ActiviteService', ['getActiviteById', 'supprimerActivite']);

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule], // Add RouterTestingModule here
      declarations: [ActiviteComponent, ExerciceComponent, QuestionListeComponent, DualActionModalComponent, ImageModalComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActiviteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


