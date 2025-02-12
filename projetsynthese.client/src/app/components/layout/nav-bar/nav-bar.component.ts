import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { NavBarContent } from '../view-models/nav-bar-content';
import { HttpClient } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { Notification } from '../../../models/notification';
import { AuthService } from '../../../services/auth/auth.service';
import { CsrfService } from '../../../services/csrf/csrf.service';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent implements OnInit, OnDestroy {
  public isCollapsed = true;
  @Input() public navBarContent!: NavBarContent;
  @Input() public notifications!: Notification[];
  @Input() public isNouvelleNotification!: boolean;



  public userInfo = AuthService.getUserInfoLocalStorage();

  public currentUrl!: string;
  private subscriptions: Subscription[] = [];

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private csrfService: CsrfService
  ) {
    this.currentUrl = this.getCurrentUrlEnding(window.location.href);
  }

  ngOnInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentUrl = this.getCurrentUrlEnding(window.location.href);
      });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

  private getCurrentUrlEnding(url: string): string {
    try {
      const urlObject = new URL(url);
      const pathname = urlObject.pathname;
      return pathname === '/' ? '/' : pathname;
    } catch (error) {
      console.error('Erreur lors du traitement de l\'URL:', error);
      return '/';
    }
  }

  public getInitials(name: string): string {
    const parts = name.split(' ', 2);
    const initials = parts.map(part => part.charAt(0).toUpperCase()).join('');
    return initials;
  }

  public logout() {
    this.subscriptions.push(this.authService.logout().subscribe(
      () => {
        sessionStorage.clear();

        // Accède à un nouveau token csrf
        this.csrfService.refreshCsrf().subscribe({
          next: () => {
            // Retourn au login
            this.router.navigate(['/login']);
          },
          error: (err) => {
            // Retourn au login
            console.error('Error refreshing CSRF token', err);
            this.router.navigate(['/login']);
          }
        })
        this.subscriptions.push(this.csrfService.refreshCsrf().subscribe({}));
      },
      (error) => {
        console.error(error); // actualy not loged in
      }));
  }

/*  enleve temporairement le cercle rouge de la cloche. Si l'utilisteur raffraichis la page, on verifie à nouveau l'état "vu" des notifications*/
  public onNotificationClick(): void {
    this.isNouvelleNotification = false;
  }
}
