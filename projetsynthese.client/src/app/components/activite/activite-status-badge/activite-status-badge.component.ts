import { Component, Input, OnInit } from '@angular/core';
import { InstanceStatus } from '../../../models/status';

@Component({
  selector: 'app-activite-status-badge',
  templateUrl: './activite-status-badge.component.html',
  styleUrl: './activite-status-badge.component.css'
})
export class ActiviteStatusBadgeComponent {
  @Input() status: InstanceStatus | undefined;
  @Input() expire: boolean | false = false;

  /**
   * Retourne les info pour le badge
   * @returns la classe et le texte
   */
  get getBadgeInfo() {
    if (!this.status) {
      return { text: 'Inconnu', class: 'bg-warning' };
    }

    if (this.expire) {
      return { text: 'Expirée', class: 'bg-danger'}
    }

    switch (this.status) {
      case InstanceStatus.AFaire:
        return { text: 'À faire', class: 'bg-secondary' };
      case InstanceStatus.Reussi:
        return { text: 'Réussi', class: 'bg-success' };
      case InstanceStatus.EnCours:
        return { text: 'En cours', class: 'bg-primary' };
    }
  }
}
