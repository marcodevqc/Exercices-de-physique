import { Pipe, PipeTransform } from '@angular/core';
import { GroupeCours } from '../../../models/groupe-cours';

@Pipe({
  name: 'groupeCoursFiltre'
})
export class GroupeCoursFiltrePipe implements PipeTransform {
  transform(groupeCours: GroupeCours[], searchTerm: string = '', isArchived: boolean | null = null): GroupeCours[] {
    if (!groupeCours) {
      return [];
    }

    let filteredGroups = groupeCours;

    // Filter by archived status if specified
    if (isArchived !== null) {
      filteredGroups = filteredGroups.filter(groupe => groupe.archiver === isArchived);
    }

    // Apply search term filter if provided
    if (searchTerm) {
      const termeLower = searchTerm.toLowerCase();
      filteredGroups = filteredGroups.filter(groupe =>
        groupe.code.toLowerCase().includes(termeLower) ||
        groupe.nom.toLowerCase().includes(termeLower)
      );
    }

    return filteredGroups;
  }
}
