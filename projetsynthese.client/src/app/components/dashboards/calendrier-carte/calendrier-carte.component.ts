import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActiviteService } from './../../../services/activite/activite.service';
import { Activite } from './../../../models/activite';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-calendrier-carte',
  templateUrl: './calendrier-carte.component.html',
  styleUrls: ['./calendrier-carte.component.css']
})


// *********** CLASSE NON UTILISÉ POUR VERSION FINALE ***********
export class CalendrierCarteComponent implements OnInit, OnDestroy {
  public activites: Activite[] = [];
  public activites_: Record<string, Activite[]> = {};
  private subscription!: Subscription;

  //Dates
  public aujourdhui: Date = new Date();
  public hier: Date = new Date();
  public demain: Date = new Date();

  // Variable pour gérer les index ouverts dans les accordéons (si nécessaire)
  openIndex: number[] = [];

  constructor(private activiteService: ActiviteService)
  {
    //Setter la date d'hier et de demain
    this.hier.setDate(this.aujourdhui.getDate() - 1)
    this.demain.setDate(this.aujourdhui.getDate() + 1)

    this.hier.setHours(0, 0, 0, 0);
    this.aujourdhui.setHours(0, 0, 0, 0);
    this.demain.setHours(0, 0, 0, 0);
  }

  /**
   * Getter qui s'occupe de retourner si la liste d'activitées est vide ou non.
   */
  get recordEstVide(): boolean {
    return Object.keys(this.activites_).length === 0;
  }

  /*Getter qui s'occupe de retouner les clés du record des activités */
  get clesActivites(): string[] {
    return Object.keys(this.activites_);
  }

  /**
   * Méthode qui s'occupe de retourner le string d'un date.
   * @param valeur Date a retourner en string
   * @returns La date en format string
   */
  getString(valeur: number | Date | undefined): string {
    return valeur ? valeur.toString() : "Aucune date d'échéance disponible!";
  }

  /**
   * Méthode d'angular qui est appelé lors de la création du component.
   * Cette méthode s'occoupe de faire une requete a l'API, et d'appeler la méthode
   * qui va s'occuper de triéer les données. 
   */
  ngOnInit(): void {
    // Subscription à l'API pour récupérer les activités
    this.subscription = this.activiteService.getActivite().subscribe(
      (donnees) => {
        this.activites_ = this.getTrierActivites(donnees);
        this.activites = donnees; 
      },
      (erreur) => {
        console.error("Une erreur s'est produite lors de la réception des activités: ", erreur);
      }
    );
  }

  /**
   * Méthode angular qui est appelé lors de la destruction du component.
   *  Cette méthode s'occupe de se desuscrire des abonnements.
   */
  ngOnDestroy(): void {
    // Se désabonne lors de la destruction du composant
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  // Fonction pour gérer l'ouverture et la fermeture des accordéons
  toggleAccordion(dayIndex: number, exerciseIndex: number): void {
    this.openIndex[dayIndex] = this.openIndex[dayIndex] === exerciseIndex ? -1 : exerciseIndex;
  }

  // Fonction de défilement horizontal pour l'area du calendrier
  onScroll(event: WheelEvent): void {
    const scrollContainer = event.currentTarget as HTMLElement;
    scrollContainer.scrollLeft += event.deltaY; // Défilement horizontal
    event.preventDefault();
  }

  /**
   * Fonction qui formate une date en fonction de son affichage (en français).
   * @param date La date à formater
   * @returns La date formatée
   */
  getDateFormatee(date: Date): string {
    return formatDate(date, 'fullDate', 'fr-CA');
  }

  /**
   * Fonction qui trie les activités selon la date de publication.
   * @param activites Liste d'activités à trier
   * @returns Record qui contient la date en format string ainsi que toutes les activitées de cette journée.
   */
  getTrierActivites(activites: Activite[]): Record<string, Activite[]> {

    //Regroupement des activités selon la date
    const groupedActivities = activites.reduce((acc: Record<string, Activite[]>, activite) => {
      if (activite.datePublication) {
        //Création de la date
        const datePublication = new Date(activite.datePublication);
        datePublication.setHours(0, 0, 0, 0);
        
        let cleDate;
        
        if (datePublication === this.hier) {
          cleDate = "Hier";
        }
        else if (datePublication === this.aujourdhui) {
          cleDate = "Aujourd'hui";
        }
        else if (datePublication === this.demain) {
          cleDate = "Demain";
        }
        else {
          cleDate = datePublication.toString();
        }
       
        // Initialiser la clé si pas existante
        if (!acc[cleDate]) {
          acc[cleDate] = [];
        }

        acc[cleDate].push(activite);
      }
      return acc;
    }, {});
    
    // Trier les clés du dictionnaire(dates)
    const sortedKeys = Object.keys(groupedActivities).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    const sortedActivities: Record<string, Activite[]> = {};
    sortedKeys.forEach(key => {
      sortedActivities[key] = groupedActivities[key];
    });

    return sortedActivities;
  }

  /**
   * Méthode qui s'occupe de retourner en format Date une date en format string passée
   * en parametres
   * @param date_str Date en format
   * @returns
   */
  getDateFromString(date_str: string): Date {
    return new Date(date_str);
  }
}
