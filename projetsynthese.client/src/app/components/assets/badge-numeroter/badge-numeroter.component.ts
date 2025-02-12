import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge-numeroter',
  templateUrl: './badge-numeroter.component.html',
  styleUrl: './badge-numeroter.component.css'
})
export class BadgeNumeroterComponent {

  @Input() numero!: number;
}
