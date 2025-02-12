import { Component, ElementRef, ViewChild, Input, ContentChild, OnInit, AfterViewInit, AfterContentInit } from '@angular/core';
import { Modal } from 'bootstrap';

/* Example

  <app-modal dataSize="m" [dataTriggerButton]="openModalBtn" dataTitle="Supression d'une variable">
    Êtes-vous certain de vouloir supprimer la variable <b>{{ variable.nom }}</b>?
    <button #ConfirmButton ngConfirmButton type="button" class="btn btn-danger" (click)="supprimerVariable(variable)">Supprimer</button>
  </app-modal>

  <button type="button" class="btn btn-outline-danger" #openModalBtn>Supprimer</button>
*/

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css'
})
export class ModalComponent implements OnInit, AfterViewInit, AfterContentInit {
  @Input() dataSize = ""; // sm, ls, xl
  @Input() dataTitle = "";
  @Input() dataTriggerButton!: HTMLElement;

  // ViewChild cherche les child de la vue du component.
  @ViewChild('ThisModal') modalElement!: ElementRef;
  private modalInstance!: Modal;

  // ContentChild cherche le contenu reçu par le component.
  @ContentChild('ConfirmButton') confirmButton!: ElementRef;

  ngOnInit() {
    if (this.dataTriggerButton) {
      this.dataTriggerButton.onclick = () => {
        this.openModal()
      }
    }
    else {
      console.error('modal.component : triggerButton not found');
    }
  }

  ngAfterViewInit() {
    this.modalInstance = new Modal(this.modalElement.nativeElement);
  }

  ngAfterContentInit() {
    if (this.confirmButton) {
      this.confirmButton.nativeElement.addEventListener('click', () => {
        this.closeModal();
      });
    }
    else {
      // console.error('modal.component : #ConfirmButton not found');
    }
  }

  openModal() {
    this.modalInstance.show();
  }

  closeModal() {
    this.modalInstance.hide();
  }
}

