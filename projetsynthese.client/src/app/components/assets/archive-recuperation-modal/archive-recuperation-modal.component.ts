import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-archive-recuperation-modal',
  templateUrl: './archive-recuperation-modal.component.html',
  styleUrl: './archive-recuperation-modal.component.css'
})
export class ArchiveRecuperationModalComponent {
  @Output() archiveItem: EventEmitter<any> = new EventEmitter<any>();// event pour archiver une activite
  @Output() recuItem: EventEmitter<any> = new EventEmitter<any>();// event pour recuperer une activite de l'archive
  @Input() item: any;
  @Input() message = "";
  @Input() modalId = "";
  @Input() modalMode = "";

  archvItem() {
     this.archiveItem.emit(this.item)
  }

  recupItem() {
    this.recuItem.emit(this.item)
  }
}
