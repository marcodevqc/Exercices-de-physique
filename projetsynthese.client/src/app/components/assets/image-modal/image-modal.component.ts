import { Component, Input, ViewEncapsulation } from '@angular/core';
declare var bootstrap: any;

@Component({
  selector: 'app-image-modal',
  templateUrl: './image-modal.component.html',
  styleUrl: './image-modal.component.css',
  encapsulation: ViewEncapsulation.None,
})
export class ImageModalComponent {
  @Input() imgSrc: string = ''; // Image à afficher dans le modal
  @Input() modalId = "";
  zoom: number = 1; // Niveau de zoom initial
  dragging = false;
  startX = 0;
  startY = 0;
  translateX = 0;
  translateY = 0;

  onMouseWheel(event: WheelEvent): void {
    // Zoom interieur ou exterieur
    if (event.deltaY < 0 && this.zoom < 5) {
      this.zoom += 0.1; // Zoom in
    } else if (event.deltaY > 0 && this.zoom > 1) {
      this.zoom -= 0.1; // Zoom out
    }
    event.preventDefault(); // Cela permet de capturer l'événement wheel et de le rediriger pour zoomer
  }

  //evenements pour déplacer l'image quand le zoom est trop proche
  onMouseDown(event: MouseEvent): void {
    this.dragging = true;
    this.startX = event.clientX - this.translateX;
    this.startY = event.clientY - this.translateY;
    event.preventDefault();
  }

  onMouseMove(event: MouseEvent): void {
    if (this.dragging) {
      this.translateX = event.clientX - this.startX;
      this.translateY = event.clientY - this.startY;
    }
  }

  onMouseUp(): void {
    this.dragging = false;
  }
}
