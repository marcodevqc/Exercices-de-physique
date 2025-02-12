import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayoutAdminComponent } from './layout-admin.component';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NotificationsModalComponent } from '../../assets/notifications-modal/notifications-modal.component';
import { NotificationSidebarComponent } from '../notification-sidebar/notification-sidebar.component'


describe('LayoutAdminComponent', () => {
  let component: LayoutAdminComponent;
  let fixture: ComponentFixture<LayoutAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LayoutAdminComponent, NavBarComponent, NotificationsModalComponent, NotificationSidebarComponent],
      imports: [HttpClientTestingModule, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LayoutAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
