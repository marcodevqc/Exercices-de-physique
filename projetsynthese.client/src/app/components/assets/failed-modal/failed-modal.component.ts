import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-failed-modal',
  templateUrl: './failed-modal.component.html',
  styleUrl: './failed-modal.component.css'
})
export class FailedModalComponent {
  @Input() message = "";
}
