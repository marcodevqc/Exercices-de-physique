import { SafeHtml } from "@angular/platform-browser";
import { Activite } from "./activite";
import { Enseignant } from "./enseignant";
import { ExerciceInstance } from "./exercice-instance";
import { Question } from "./question/question";
import { Variable } from "./variable";

export interface Exercice {
  id: number;

  titre: string;
  enonce: string;

  questions: Question[];
  variables?: Variable[];
  enonceAffichage?: SafeHtml; // pour affichage seulement ne pas passer au serveur
  auteurUtilisateurId?: string;
  auteur?: Enseignant;

  activiteId: number;
  activite?: Activite;
  numeroExercice?: number;

  // a ne plus utiliser
  image?: string; // remplacer par démarche rich text en théorie
  isPublique?: boolean; // a voir peut etre remplacer par auteurId = null
  demarcheDisponible?: boolean; // un démarche devrais toujours etre disponible mais peut etre vide

  exercicesInstance?: ExerciceInstance[];
}
