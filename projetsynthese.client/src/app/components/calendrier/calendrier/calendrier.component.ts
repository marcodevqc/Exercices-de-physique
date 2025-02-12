import { Component, OnInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CalendarView, CalendarEvent } from 'angular-calendar';
import * as bootstrap from 'bootstrap';
import { RappelActivite, TimeFrame } from '../../../models/rappelActivite';
import { Observable, Subscription, forkJoin, of } from 'rxjs';
import { catchError, finalize, take } from 'rxjs/operators';
import { RappelActiviteService } from '../../../services/rappelActivite/rappel-activite.service';
import { ActiviteService } from '../../../services/activite/activite.service';
import { Router } from '@angular/router';
import { Toast } from 'bootstrap';

interface EventColor {
  primary: string;
  secondary: string;
}

@Component({
  selector: 'app-calendrier',
  templateUrl: './calendrier.component.html',
  styleUrls: ['./calendrier.component.css']
})
export class CalendrierComponent implements OnInit, OnDestroy {
  view: CalendarView = CalendarView.Month;
  calendarView = CalendarView;
  viewDate: Date = new Date();
  events: CalendarEvent[] = [];
  rappels: RappelActivite[] = [];
  selectedEvent: CalendarEvent | null = null;
  deletedRappels: number[] = [];
  modifiedRappels: number[] = [];
  abonnementRappels: Subscription | null = null;
  abonnementActivite: Subscription | null = null;
  remise = '12:00';
  titre = 'Titre';
  eventHasEnded = false;
  hadError = false;
  TimeFrame = TimeFrame;

  @ViewChild('rappelModal') rappelModal!: ElementRef;

  constructor(private rappelActiviteService: RappelActiviteService, private activiteService: ActiviteService, private router: Router) { }

  ngOnInit() {
    this.abonnementActivite = this.activiteService.getActivitesDeEtudiantAsync().subscribe(
      (data) => {
        // Ajoute un évènement pour chaque activite avec une date
        for (const activite of data) {
          if (activite.dateEcheance) {
            const dataEcheance = new Date(activite.dateEcheance);
            const dataEcheanceStart = new Date(dataEcheance);
            dataEcheanceStart.setHours(dataEcheance.getHours() - 1);

            this.addEvent(
              activite.id,
              activite.nom,
              dataEcheanceStart,
              dataEcheance,
              { primary: 'blue', secondary: 'lightblue' },
              false
            );
          }
        }
      },
      (error) => {
        console.error('Error fetching activite', error);
      }
    );
  }

  ngOnDestroy(): void {
    this.abonnementRappels?.unsubscribe();
    this.abonnementActivite?.unsubscribe();
  }

  // Methode pour ajouter un rappel
  ajouterRappel(preference?: RappelActivite) {
    const newPreference: RappelActivite = preference || {
      id: 0,
      activiteId: +(this.selectedEvent?.id || 0),
      utilisateurId: 1,
      notificationId: 1,
      time: null,
      timeFrame: null,
    };
    this.rappels.push(newPreference)
  }

  //Méthode pour valider les rappels
  isRappelsValide() : boolean {
    for (const preference of this.rappels) {
      if (preference.time == null || preference.time < 1 || preference.time > 100 || preference.timeFrame == null) {
        return false;
      }
    }
    return true;
  }

  // Function pour supprimer un rappel
  deleteRappel(rappel: RappelActivite) {
    const index = this.rappels.indexOf(rappel);

    if (index > -1) {
      this.rappels.splice(index, 1);
    }

    // Ne supprime que ceux déjà présent
    if (rappel.id !== 0) {
      this.deletedRappels.push(rappel.id);
      return;
    }
  }

  // Function pour modifier un rappel
  modifierRappel(rappel: RappelActivite) {
    // Rappel pas ajouter donc aucun but de le modifier
    if (rappel.id == 0) {
      return;
    }

    // Ajoute le rappel si pas déjà dans la liste
    if (!this.modifiedRappels.includes(rappel.id)) {
      this.modifiedRappels.push(rappel.id);
    }
  }

  // Ajoute un évènement
  private addEvent(id: number, title: string, start: Date, end?: Date, color?: EventColor, allDay?: boolean) {
    // Dû à un bug du composant, met l'évènement pour toute la journée si le allDay est vrai
    if (allDay) {
      start.setHours(0, 0, 0, 0);
      end = end || new Date(start);
      end.setHours(23, 59, 59, 999);
    }

    const newEvent: CalendarEvent = {
      id,
      title,
      start,
      end,
      color: color || { primary: '#007bff', secondary: '#e0e0e0' }
    };
    this.events = [...this.events, newEvent];
  }

  // Ouvre le modal
  openEventDialog(event: CalendarEvent): void {
    // Supprime les données de l'ancien dialog
    this.clearRappels();

    // Stocke le event
    this.selectedEvent = event;

    this.eventHasEnded = false;
    if (this.selectedEvent.end && this.selectedEvent.end.getTime() < Date.now()) {
      this.eventHasEnded = true;
    }

    const modal = new bootstrap.Modal(this.rappelModal.nativeElement);

    // Information dans le titre
    this.titre = this.selectedEvent.title;
    const hours = this.selectedEvent.end?.getHours();
    const minutes = this.selectedEvent.end?.getMinutes();

    this.remise = `${hours?.toString().padStart(2, '0')}:${minutes?.toString().padStart(2, '0')}`;

    // Accède au rappels de l'activite
    this.abonnementRappels = this.rappelActiviteService.getListRappelFromActivite(+(this.selectedEvent?.id || 0)).subscribe(
      (data) => {
        // Met les rappels en ordre
        this.rappels = data.sort((a, b) => {
          const calculateEffectiveTime = (rappel: RappelActivite): number => {
            if (rappel.time === null || rappel.timeFrame === null) {
              return Infinity;
            }

            switch (rappel.timeFrame) {
              case TimeFrame.Minute:
                return rappel.time;
              case TimeFrame.Heure:
                return rappel.time * 60;
              case TimeFrame.Jour:
                return rappel.time * 1440;
              default:
                return Infinity;
            }
          };

          const effectiveTimeA = calculateEffectiveTime(a);
          const effectiveTimeB = calculateEffectiveTime(b);

          return effectiveTimeA - effectiveTimeB;
        });
      },
      (error) => {
        console.error('Error fetching rappels', error);
      },
      () => {
        this.abonnementRappels?.unsubscribe();
        this.abonnementRappels = null;
      }
    );

    modal.show();
  }

  // Ferme le modal
  closeModal(): void {
    const modal = bootstrap.Modal.getInstance(this.rappelModal.nativeElement);
    if (modal) {
      modal.hide();
    }
  }

  // Function après confirmation dans le modal
  onConfirm(): void {
    this.closeModal();
    this.hadError = false;

    const operations: Observable<any>[] = [];

    // Suppression
    this.deletedRappels.forEach(rappelId => {
      operations.push(
        this.rappelActiviteService.supprimerRappelActivite(rappelId).pipe(
          take(1),
          catchError(error => {
            console.error('Erreur durant suppression', error);
            this.hadError = true;
            return of(null);
          })
        )
      );
    });

    // Ajout
    const rappelsToAdd = this.rappels.filter(rappel => rappel.id === 0);
    rappelsToAdd.forEach(rappel => {
      operations.push(
        this.rappelActiviteService.ajouterRappelActivite(rappel).pipe(
          take(1),
          catchError(error => {
            console.error('Erreur durant ajout', error);
            this.hadError = true;
            return of(null);
          })
        )
      );
    });

    // Modification
    // Inclut seulement les rappels modifier
    const rappelsToModify = this.rappels.filter(rappel =>
      this.modifiedRappels.includes(rappel.id)
    );

    rappelsToModify.forEach(rappel => {
      operations.push(
        this.rappelActiviteService.modifierRappelActivite(rappel.id, rappel).pipe(
          take(1),
          catchError(error => {
            console.error('Erreur durant la modification', error);
            this.hadError = true;
            return of(null);
          })
        )
      );
    });

    // Execute tous les appels
    forkJoin(operations).pipe(
      finalize(() => {
        // Execute quand tout est complété

        if (this.hadError) {
          const toastLive = document.getElementById('liveToastError');
          if (toastLive) {
            const toastBootstrap = Toast.getOrCreateInstance(toastLive);
            toastBootstrap.show();
          }
        } else if (rappelsToModify.length || rappelsToAdd.length || this.deletedRappels.length) {
          const toastLive = document.getElementById('liveToast');
          if (toastLive) {
            const toastBootstrap = Toast.getOrCreateInstance(toastLive);
            toastBootstrap.show();
          }
        }
      })
    ).subscribe();
  }


  // Clear la liste de rappels, modification et suppression
  clearRappels(): void {
    this.selectedEvent = null;
    this.deletedRappels = [];
    this.modifiedRappels = [];
    this.rappels = [];
  }

  navigateToActivity(id: string | number | undefined): void {
    this.closeModal();
    this.router.navigate(['/etudiant/activite', id]);
  }
}
