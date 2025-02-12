import { GroupeCours } from "../groupe-cours";
import { IdentityUserDto } from "./identity-user-dto";

export interface EtudiantDto {
  id: number;
  utilisateurId: string;
  utilisateur?: IdentityUserDto;
  numeroEtudiant: string;
  nom: string;
  prenom: string;
  cours: GroupeCours[];
}
