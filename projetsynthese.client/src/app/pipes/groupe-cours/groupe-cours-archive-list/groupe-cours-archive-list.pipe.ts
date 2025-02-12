import { Pipe, PipeTransform } from '@angular/core';
import { GroupeCours } from '../../../models/groupe-cours';

@Pipe({
  name: 'GroupeCoursArchiveList'
})
export class GroupeCoursArchiveListPipe implements PipeTransform {

  transform(groupeCoursList: GroupeCours[]): boolean {
    console.log('Input:', groupeCoursList);
    const result = groupeCoursList.some(groupe => groupe.archiver);
    console.log('Output:', result);
    return result;
  }

}
