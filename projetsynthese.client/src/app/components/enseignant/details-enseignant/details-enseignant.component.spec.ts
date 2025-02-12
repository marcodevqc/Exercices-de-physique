import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsEnseignantComponent } from './details-enseignant.component';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';

describe('DetailsEnseignantComponent', () => {
  let component: DetailsEnseignantComponent;
  let fixture: ComponentFixture<DetailsEnseignantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      declarations: [DetailsEnseignantComponent],
      providers: [
        EnseignantService,
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({ get: () => '1' }) // Mock ActivatedRoute
          }
        }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailsEnseignantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });   

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
