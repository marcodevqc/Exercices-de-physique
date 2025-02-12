import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UnauthorizedComponent } from './unauthorized.component';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { of } from 'rxjs';

// Mock AuthService
class MockAuthService {
  static getUserInfoLocalStorage() {
    return { role: 'Etudiant' }; // Default mock role for testing
  }
}

// Mock ActivatedRoute
class MockActivatedRoute {
  // You can define any specific behavior here if needed
}

describe('UnauthorizedComponent', () => {
  let component: UnauthorizedComponent;
  let fixture: ComponentFixture<UnauthorizedComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UnauthorizedComponent],
      imports: [RouterModule], // Import RouterModule to enable routerLink directive
      providers: [
        { provide: AuthService, useClass: MockAuthService }, // Provide the mock service
        { provide: ActivatedRoute, useClass: MockActivatedRoute }, // Mock ActivatedRoute
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UnauthorizedComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router); // Inject the router
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the redirectUrl to / if the role is not Etudiant, Enseignant, or Admin', () => {
    // Arrange: Set the role to an invalid role
    spyOn(MockAuthService, 'getUserInfoLocalStorage').and.returnValue({ role: 'InvalidRole' });

    // Act: Trigger ngOnInit
    component.ngOnInit();

    // Assert: Check that the redirectUrl defaults to '/'
    expect(component.redirectUrl).toBe('/');
  });
});
