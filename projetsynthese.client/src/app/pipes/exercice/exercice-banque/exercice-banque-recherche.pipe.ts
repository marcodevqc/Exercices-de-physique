import { Pipe, PipeTransform } from '@angular/core';
import { Exercice } from '../../../models/exercice';

@Pipe({
  name: 'exerciceBanqueRecherche'
})
export class ExerciceBanqueRecherchePipe implements PipeTransform {

  transform(exercices: Exercice[], searchText: string): Exercice[] {
    if (!exercices || !searchText) {
      return exercices;
    }
   
    searchText = searchText.toLowerCase();
    return exercices.filter(exercice =>
      exercice.titre.toLowerCase().includes(searchText)
    );
  }

}
