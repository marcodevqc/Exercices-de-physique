import { Pipe, PipeTransform } from '@angular/core';
import { Activite } from '../../../models/activite'

@Pipe({
  name: 'rechercheActiviteFiltre'
})
export class AjoutActivitePipe implements PipeTransform {

  transform(activites: Activite[], searchText: string): Activite[] {
    if (!activites || !searchText) {
      return activites;
    }
    // Convert search text to lowercase for case-insensitive comparison
    searchText = searchText.toLowerCase();
    return activites.filter(activite =>
      activite.nom.toLowerCase().includes(searchText)
    );
  }

}
