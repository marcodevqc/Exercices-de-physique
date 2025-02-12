import { Etudiant } from "./etudiant";
import { Exercice } from "./exercice";
import { ReponseUtilisateur } from "./reponse-utilisateur";
import { InstanceStatus } from "./status";
import { VariableInstance } from "./variable-instance";

export interface ExerciceInstance {
  id: number;
  exerciceId: number;
  utilisateurId: string;
  dateGenere: Date; 
  status: InstanceStatus;
  score?: number;
  maxScore?: number;

  variablesInstance?: VariableInstance[];
  reponsesUtilisateur?: ReponseUtilisateur[];
  exercice?: Exercice;
  utilisateur?: Etudiant;
}
