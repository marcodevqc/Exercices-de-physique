import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastService } from './services/toast/toast.service';
import { CsrfService } from './services/csrf/csrf.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  @ViewChild('mathContainer', { static: false }) mathContainer!: ElementRef;
  private subscription!: Subscription;
  title = 'projetsynthese.client';

  constructor(
    private csrfService: CsrfService,
    private http: HttpClient,
    public toastService: ToastService
  ) { }

  ngOnInit() {
    // Crée un nouveau token csrf qui sera set dans les cookies
    this.subscription = this.csrfService.refreshCsrf().subscribe({})
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }
}
