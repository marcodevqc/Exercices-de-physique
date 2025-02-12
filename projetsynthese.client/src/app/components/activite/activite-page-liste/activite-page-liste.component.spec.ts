import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiviteListeComponent } from '../activite-liste/activite-liste.component';
import { ActivitePageListeComponent } from './activite-page-liste.component';
import { HttpClientModule } from '@angular/common/http';
import { ActiviteService } from '../../../services/activite/activite.service';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

describe('ActivitePageListeComponent', () => {
  let component: ActivitePageListeComponent;
  let fixture: ComponentFixture<ActivitePageListeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientModule],
      declarations: [ActivitePageListeComponent, ActiviteListeComponent],
      providers: [
        ActiviteService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: jasmine.createSpy().and.returnValue('1') },
            },
            paramMap: of({ get: jasmine.createSpy().and.returnValue('1') }), // for observable params
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActivitePageListeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
