import { Component, Input } from '@angular/core';

interface ProgressBarDiagramData {
  title?: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-bar-diagram',
  templateUrl: './bar-diagram.component.html',
  styleUrl: './bar-diagram.component.css'
})

export class BarDiagramComponent {
  @Input() dataList!: ProgressBarDiagramData[];
  @Input() style!: string;
}
