import { Pipe, PipeTransform } from '@angular/core';
import { EnseignantDto } from '../../../models/DTOs/enseignant-dto';

@Pipe({
  name: 'enseignantDtoFiltrePipe'
})
export class EnseignantDtoFiltrePipe implements PipeTransform {

  transform(enseignantsDto: EnseignantDto[], searchTerm: string): EnseignantDto[] {
    if (!enseignantsDto || !searchTerm) {
      return enseignantsDto;
    }

    const termeLower = searchTerm.toLowerCase();
    return enseignantsDto.filter(enseignant =>
      enseignant.noEnseignant?.toLowerCase().includes(termeLower) ||
      enseignant.nom?.toLowerCase().includes(termeLower) ||
      enseignant.prenom?.toLowerCase().includes(termeLower)
    );
  }

}
