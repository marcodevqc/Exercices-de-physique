// Fix by Marc-Anthony

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayoutEtudiantComponent } from './layout-etudiant.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { NotificationsModalComponent } from '../../assets/notifications-modal/notifications-modal.component';
import { RouterTestingModule } from '@angular/router/testing';
import { NotificationSidebarComponent } from '../notification-sidebar/notification-sidebar.component'

describe('LayoutEtudiantComponent', () => {
  let component: LayoutEtudiantComponent;
  let fixture: ComponentFixture<LayoutEtudiantComponent>;

  // html elements
  let navBarElement: HTMLElement;
  let routerOutletElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LayoutEtudiantComponent, NavBarComponent, NotificationsModalComponent, NotificationSidebarComponent], //fix les missing declarations 
      imports: [HttpClientTestingModule, RouterModule, RouterTestingModule], // fix les imports
    })
      .compileComponents();

    fixture = TestBed.createComponent(LayoutEtudiantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();


    /**
     * Prendre les components html pour verifier si il sont bon
     */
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

});
