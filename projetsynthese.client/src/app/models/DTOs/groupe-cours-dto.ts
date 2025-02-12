import { Activite } from "../activite";
import { GroupeCours } from "../groupe-cours";
import { IdentityUserDto } from "./identity-user-dto";

export interface GroupeCoursDto {
  id: number;
  nom: string;
  lien: string;
  sn: number;
  campus: string;
  code: string;
  numgroupe: number;
  enseignantId: number;
  archiver: boolean;
  activities: Activite[];
}
