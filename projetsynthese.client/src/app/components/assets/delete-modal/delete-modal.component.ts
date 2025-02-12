import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-delete-modal',
  templateUrl: './delete-modal.component.html',
  styleUrl: './delete-modal.component.css'
})
export class DeleteModalComponent {
  @Output() removeItem: EventEmitter<any> = new EventEmitter<any>();
  @Input() item: any;
  @Input() message = "";
  @Input() modalId = "";
  @Input() boutonMessage = "Supprimer";

  rmItem() {
    this.removeItem.emit(this.item)
  }
}
