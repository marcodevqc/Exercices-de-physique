import { GroupeCours } from "../groupe-cours";
import { IdentityUserDto } from "./identity-user-dto";

export interface EnseignantDto {
  id: number;
  utilisateurId: string;
  utilisateur?: IdentityUserDto;
  noEnseignant: string;
  nom: string;
  prenom: string;
  groupeCours?: GroupeCours[];
}
