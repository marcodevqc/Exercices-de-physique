import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-admin-groupe-cours-card-info',
  templateUrl: './admin-groupe-cours-card-info.component.html',
  styleUrl: './admin-groupe-cours-card-info.component.css'
})
export class AdminGroupeCoursCardInfoComponent {
  @Input() groupe!: any;
  @Input() openDeleteModal!: (groupe: any) => void;

  getStudentCount(): number {
    return this.groupe.etudiants ? this.groupe.etudiants.length : 0;
  }

  getActivityCount(): number {
    return this.groupe.activities ? this.groupe.activities.length : 0;
  }

  getSnLevel(): string {
    return `SN${this.groupe.sn}`;
  }
}
