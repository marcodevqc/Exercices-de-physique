import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as Highcharts from 'highcharts';
import { SeriesDiagram } from '../../../models/seriesDiagram';

@Component({
  selector: 'app-diagramme',
  templateUrl: './diagramme.component.html',
  styleUrl: './diagramme.component.css'
})

export class DiagrammeComponent implements OnInit {
  //Variables pour le diagramme
  @Input() titleText!: string;
  @Input() diagramSize!: string;

  @Input() dataLabelColor!: string;
  @Input() dataLabelFontWeight!: string;
  @Input() dataLabelTextOutline!: string;

  @Input() seriesName!: string;
  @Input() seriesType!: 'pie' | 'line' | 'bar';
  @Input() seriesData!: SeriesDiagram[];

  Highcharts: typeof Highcharts = Highcharts;
  currentUrl!: string;
  userRole = "";
  chartOptions: Highcharts.Options = {};
  ;

  constructor(private router: Router) { }

  ngOnInit() {
    this.ajoutOptionsDiagram();
  }

  /**
   * Méthode qui s'occupe de setter les options du diagramme HighChart
   * selon les données qui lui seront envoyé.
   */
  ajoutOptionsDiagram() {
    this.chartOptions = {
      title: {
        text: this.titleText,
        style: {
          color: "#000000"
        }
      },
      plotOptions: {
        pie: {
          size: this.diagramSize,
          dataLabels: {
            enabled: true,
            style: {
              color: this.dataLabelColor,
              fontWeight: this.dataLabelFontWeight,
              textOutline: this.dataLabelTextOutline
            }
          }
        }
      },
      colors: ['#198754', '#0D6EFD', '#6C757D', '#DC3545'],
      series: [{
        name: this.seriesName,
        type: this.seriesType,
        data: this.seriesData,
      }],
      credits: {
        enabled: false
      }
    }
  }
}
