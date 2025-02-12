import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dual-action-modal',
  templateUrl: './dual-action-modal.component.html',
  styleUrl: './dual-action-modal.component.css'
})
export class DualActionModalComponent {
  @Output() button_left_action: EventEmitter<any> = new EventEmitter<any>();
  @Output() button_right_action: EventEmitter<any> = new EventEmitter<any>();
  @Input() item: any;
  @Input() titre = "";
  @Input() message = "";
  @Input() modalId = "";
  @Input() button_left_class_type = "btn-secondary";
  @Input() button_right_class_type = "btn-primary";
  @Input() button_left_titre = "";
  @Input() button_right_titre = "";

  button_left_action_execute() {
    this.button_left_action.emit(this.item)
  }

  button_right_action_execute() {
    this.button_right_action.emit(this.item)
  }
}
