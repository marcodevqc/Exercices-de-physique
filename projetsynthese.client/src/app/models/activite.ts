import { Enseignant } from "./enseignant";
import { Exercice } from "./exercice";
import { RappelActivite } from "./rappelActivite"


export interface Activite {
  id: number;
  nom: string;
  description: string;
  dateEcheance?: Date;
  datePublication?: Date;
  auteur?: Enseignant;
  auteurEnseignantId: string;
  isPublique: boolean;
  isArchiver: boolean;
  exercices?: Exercice[];
  groupeCoursId?: number;
  rappelsActivite?: RappelActivite[];
  numeroActivite?: number; 
}
