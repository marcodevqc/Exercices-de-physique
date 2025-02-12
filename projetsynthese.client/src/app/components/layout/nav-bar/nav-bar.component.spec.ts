import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NavBarComponent } from './nav-bar.component';
import { RouterTestingModule } from '@angular/router/testing';
import { NotificationSidebarComponent } from '../notification-sidebar/notification-sidebar.component'

describe('NavBarComponent', () => {
  let component: NavBarComponent;
  let fixture: ComponentFixture<NavBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      declarations: [NavBarComponent, NotificationSidebarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(NavBarComponent);
    component = fixture.componentInstance; // Assurez-vous que le composant est instancié ici

    // Initialiser navBarContent avec des valeurs réelles
    component.navBarContent = {
      title: {
        text: 'Titre',
        link: '/home',
        icon: 'home'
      },
      links: [
        { text: 'Link 1', link: '/link1', icon: 'link' },
        { text: 'Link 2', link: '/link2', icon: 'link' }
      ],
      dropdown: []
    };

    fixture.detectChanges(); // Déclenche la détection des changements
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
