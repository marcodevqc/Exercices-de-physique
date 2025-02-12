import { Component } from '@angular/core';

// @auth Xavier Labine-Collins et Guillaume Paoli

interface graph {
  title: string;
  img: string;
  vars: string[];
}

@Component({
  selector: 'app-modal-add-graphique',
  templateUrl: './modal-add-graphique.component.html',
  styleUrl: './modal-add-graphique.component.css'
})
export class ModalAddGraphiqueComponent {
  public graphs: graph[] = [
    {
      title: 'Graphique linéraire',
      img: 'assets/img/graph1.jpg',
      vars: [
        'X',
        'Y'
      ]
    },
    {
      title: 'Graphique d\'angle',
      img: 'assets/img/graph2.jpg',
      vars: [
        'L\'angle',
      ]
    },
    {
      title: 'Graphique de force',
      img: 'assets/img/graph3.jpg',
      vars: [
        'La masse',
        'La friction',
        'L\'angle',
      ]
    },
  ];

  public selectedGraph: graph = { title: '', img: '', vars: [] };

  public SelectGraph(graph: graph) {
    this.selectedGraph = graph;
  }
}
