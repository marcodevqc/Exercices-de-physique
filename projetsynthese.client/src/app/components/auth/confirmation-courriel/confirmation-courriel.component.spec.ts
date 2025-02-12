import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ConfirmationCourrielComponent } from './confirmation-courriel.component';
import { RegistreService } from '../../../services/registre/registre.service';
import { throwError, Subscription } from 'rxjs';


describe('ConfirmationCourrielComponent', () => {
  let component: ConfirmationCourrielComponent;
  let fixture: ComponentFixture<ConfirmationCourrielComponent>;
  let mockRegistreService: jasmine.SpyObj<RegistreService>;

  beforeEach(async () => {
    mockRegistreService = jasmine.createSpyObj('RegistreService', ['confirmerCourriel']);
    mockRegistreService.confirmerCourriel.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      declarations: [ConfirmationCourrielComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParams: {
                token: 'mockToken',
                courriel: 'mockEmail@example.com',
              },
            },
          },
        },
        { provide: RegistreService, useValue: mockRegistreService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationCourrielComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
