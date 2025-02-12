import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';

import { ActiviteFormComponent } from './activite-form.component';
import { ExerciceService } from '../../../services/exercice/exercice.service';

describe('ActiviteFormComponent', () => {
  let component: ActiviteFormComponent;
  let fixture: ComponentFixture<ActiviteFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiviteFormComponent],
      imports: [
        HttpClientTestingModule,
        FormsModule
      ],
      providers: [{
        provide: ActivatedRoute,
        useValue: {
          paramMap: of({ get: () => '1' })
        }

      }]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ActiviteFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
