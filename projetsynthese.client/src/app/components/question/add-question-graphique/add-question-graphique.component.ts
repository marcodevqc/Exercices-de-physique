import { Component } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-add-question-graphique',
  templateUrl: './add-question-graphique.component.html',
  styleUrl: './add-question-graphique.component.css'
})
export class AddQuestionGraphiqueComponent {
  graphSvg: SafeHtml = '';

  constructor(private sanitizer: DomSanitizer) { }


  showMessage(message: HTMLParagraphElement): void {
    // Enlève le d-none pour affiche le message de succès
    message.classList.remove('d-none');

    setTimeout(() => {
      message.classList.add('d-none');
    }, 3000); // Cache le message après 3 secondes
  }

  generateGraph(): void {      
    // Hardcode pour générer des données random
    const a = Math.floor(Math.random() * 70) + 10;
    const b = Math.floor(Math.random() * 70) + 10;


    const svgContent = `
      <svg class="graph" width="300" height="300" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <!-- X and Y Axes -->
        <line x1="10" y1="50" x2="90" y2="50" stroke="black" stroke-width="0.5" />
        <line x1="50" y1="90" x2="50" y2="10" stroke="black" stroke-width="0.5" />

        <!-- Vector -->
        <line x1="50" y1="50" x2="${a}" y2="${b}" stroke="red" stroke-width="1.5" />
        
        <!-- Dotted lines -->
        <line x1="${a}" y1="${b}" x2="${a}" y2="50" stroke="black" stroke-width="0.5" stroke-dasharray="2,2" />
        <line x1="${a}" y1="50" x2="50" y2="50" stroke="black" stroke-width="0.5" stroke-dasharray="2,2" />

        <!-- Points and labels -->
        <text x="${a + 2}" y="${b}" font-size="4">(a; b)</text>
        <text x="45" y="55" font-size="4">(a, b)</text>
        
        <!-- Axis labels -->
        <text x="95" y="55" font-size="4">x</text>
        <text x="55" y="10" font-size="4">y</text>
        <text x="48" y="55" font-size="4">0</text>

        <!-- Horizontal and Vertical Labels -->
        <text x="40" y="55" font-size="4">a</text>
        <text x="55" y="40" font-size="4">b</text>
      </svg>
    `;

    this.graphSvg = this.sanitizer.bypassSecurityTrustHtml(svgContent);

  }
}
