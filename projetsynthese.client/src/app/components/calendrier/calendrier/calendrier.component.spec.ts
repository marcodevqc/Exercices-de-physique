import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CalendrierComponent } from './calendrier.component';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { ActiviteService } from '../../../services/activite/activite.service';
import { RappelActiviteService } from '../../../services/rappelActivite/rappel-activite.service';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFrCa from '@angular/common/locales/fr-CA';
import { Activite } from '../../../models/activite';
import { By } from '@angular/platform-browser';
import { SucessModalComponent } from '../../assets/sucess-modal/sucess-modal.component';
import { FailedModalComponent } from '../../assets/failed-modal/failed-modal.component';

registerLocaleData(localeFrCa);

describe('CalendrierComponent', () => {
  let component: CalendrierComponent;
  let fixture: ComponentFixture<CalendrierComponent>;
  let mockActiviteService: jasmine.SpyObj<ActiviteService>;
  let mockRappelActiviteService: jasmine.SpyObj<RappelActiviteService>;

  beforeEach(async () => {
    mockActiviteService = jasmine.createSpyObj('ActiviteService', ['getActivitesDeEtudiantAsync']);
    mockRappelActiviteService = jasmine.createSpyObj('RappelActiviteService', ['getListRappelActivite']);

    mockActiviteService.getActivitesDeEtudiantAsync.and.returnValue(of([]));
    mockRappelActiviteService.getListRappelActivite.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [CalendrierComponent, SucessModalComponent, FailedModalComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        NgbModule,
        CalendarModule.forRoot({ provide: DateAdapter, useFactory: adapterFactory })
      ],
      providers: [
        { provide: ActiviteService, useValue: mockActiviteService },
        { provide: RappelActiviteService, useValue: mockRappelActiviteService },
        { provide: LOCALE_ID, useValue: 'fr-CA' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CalendrierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('doit fetch activite', () => {
    expect(mockActiviteService.getActivitesDeEtudiantAsync).toHaveBeenCalled();
  });

  it('Change vue à mois quand le bouton "mois" est appuyé', () => {
    const monthButton = fixture.debugElement.query(By.css('#monthButton')).nativeElement;
    monthButton.click();
    fixture.detectChanges();
    expect(component.view).toBe(component.calendarView.Month);
  });

  it('Change vue à semaine quand le bouton "semaine" est appuyé', () => {
    const weekButton = fixture.debugElement.query(By.css('#weekButton')).nativeElement;
    weekButton.click();
    fixture.detectChanges();
    expect(component.view).toBe(component.calendarView.Week);
  });

  it('montre alert quand activité arrivé à échéance', () => {
    component.eventHasEnded = true;
    fixture.detectChanges();

    const alert = fixture.debugElement.query(By.css('.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain(' Cette activité a déjà dépassé la date limite. ');
  });

  it('Montre le bon titre dans le modal', () => {
    component.remise = 'Test Remise';
    component.titre = 'Test Titre';
    fixture.detectChanges();

    const title = fixture.debugElement.query(By.css('#deleteModalLabel')).nativeElement;
    expect(title.textContent).toContain('Test Titre');
  });


  it('Doit fermer le modal quand "annulé" est appuyé', () => {
    spyOn(component, 'closeModal');
    const cancelButton = fixture.debugElement.query(By.css('.btn-secondary')).nativeElement;
    cancelButton.click();
    expect(component.closeModal).toHaveBeenCalled();
  });

});
