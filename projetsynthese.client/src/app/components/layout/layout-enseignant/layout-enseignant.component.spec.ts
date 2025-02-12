// Fix by Marc-Anthony
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayoutEnseignantComponent } from './layout-enseignant.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component'; // Adjust the import path
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NotificationsModalComponent } from '../../assets/notifications-modal/notifications-modal.component';
import { NotificationSidebarComponent } from '../notification-sidebar/notification-sidebar.component'
import { EnseignantService } from '../../../services/enseignant/enseignant.service';


describe('LayoutEnseignantComponent', () => {
  let component: LayoutEnseignantComponent;
  let fixture: ComponentFixture<LayoutEnseignantComponent>;


  let navBarElement: HTMLElement;
  let routerOutletElement: HTMLElement;
  let notificationsModalElement: HTMLElement;



  beforeEach(async () => {

    const mockEnseignantService = {
      getisAdmin: jasmine.createSpy('getisAdmin').and.returnValue({
        subscribe: (callback: (isAdmin: boolean) => void) => callback(true), // Mock pour "isAdmin = true"
      }),
    };

    await TestBed.configureTestingModule({
      declarations: [
        LayoutEnseignantComponent,
        NavBarComponent,
        NotificationsModalComponent,
        NotificationSidebarComponent,
      ],
      imports: [HttpClientTestingModule, RouterModule, RouterTestingModule],
      providers: [
        { provide: EnseignantService, useValue: mockEnseignantService },
      ],
    }).compileComponents();


    fixture = TestBed.createComponent(LayoutEnseignantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    navBarElement = fixture.nativeElement.querySelector('app-nav-bar');
    routerOutletElement = fixture.nativeElement.querySelector('router-outlet');
  });

  /**
 * should create le layout bien sur
 */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * should create la navbar bien sur
   */
  it('should render nav-bar component', () => {
    expect(navBarElement).toBeTruthy();
  });

  /**
   * doit avoir le router-outlet bien sur
   */
  it('should render router-outlet', () => {
    expect(routerOutletElement).toBeTruthy();
  });

  it('should ajouter "Changer en admin" à la navBarContent.dropdown si lutilisateur est admin', () => {
    const dropdownAttendu = {
      text: 'Changer en admin',
      link: '/admin',
      icon: '',
    };

    const dropdownContainsExpected = component.navBarContent.dropdown.some(
      (item) =>
        item.text === dropdownAttendu.text &&
        item.link === dropdownAttendu.link &&
        item.icon === dropdownAttendu.icon
    );

    expect(dropdownContainsExpected).toBeTrue();
  });
});
