import { SafeHtml } from "@angular/platform-browser";
import { Indice } from "../indice";
import { ReponseUtilisateur } from "../reponse-utilisateur";

export interface Question  {
  [x: string]: unknown;
  $type: TypeQuestion;
  id: number;
  enonce: string;
  enonceAffichage?: SafeHtml; // pour affichage seulement ne pas passer au serveur
  demarche?: string;
  demarcheAffichage?: SafeHtml; // pour affichage seulement ne pas passer au serveur
  exerciceId: number;
  demanderDemarche: boolean;
  indices: Indice[];
  reponsesUtilisateur: ReponseUtilisateur[];
  isValid?: boolean;
}

export enum TypeQuestion {
  Vide = "",
  Deroulante = "deroulante",
  Numerique = "numerique",
  Troue = "troue",
  Choix = "choix"
}
