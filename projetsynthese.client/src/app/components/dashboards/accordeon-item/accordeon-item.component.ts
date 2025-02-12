import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-accordeon-item',
  templateUrl: './accordeon-item.component.html',
  styleUrl: './accordeon-item.component.css'
})
export class AccordeonItemComponent implements OnInit {
  public route = "";
  @Input() accordeonTexteBouton!: string;
  @Input() dateLimite!: string;
  @Input() datePulication!: string;
  @Input() idCollapse!: string;
  @Input() idActivite!: number;

  constructor(private router: Router) {

  }

  /**
   * Méthode d'angular qui est appelé lors de la création du component.
   * Cette méthode s'occupe d'appeler les méthodes pour l'url nécessaire
   * pour la navigation ainsi que d'appeler une méthode qui s'occupe de calculer si une
   * date est dans la passé.
   */
  ngOnInit(): void {
    this.creerUrl();
    this.datePassee();
  }

  /**
   * Function qui s'occupde de creer l'url pour voir une certaine activité.
   */
  creerUrl():void {
    if (this.router.url.startsWith("/etudiant")) {
      this.route = "/etudiant/activite/" + this.idActivite;
    }
    else if (this.router.url.startsWith("/enseignant")) {
      this.route = "/enseignant/activite/" + this.idActivite;
    }
    else if (this.router.url.startsWith("/admin")) {
      this.route = "/admin/activite/" + this.idActivite;
    }

    
  }

  /**
   * Function qui s'occupe de retourner un bolean qui represente si
   * la date de limite est passée ou non 
   * @returns Si la date est passée, ou non
   */
  datePassee(): boolean {
    const date_comparaison = this.dateLimite < this.datePulication;
    return date_comparaison;
  }
}
