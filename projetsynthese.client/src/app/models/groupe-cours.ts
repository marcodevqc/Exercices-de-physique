/* eslint-disable @typescript-eslint/array-type */


import { Etudiant } from "./etudiant";
import { Enseignant } from "./enseignant";
import { Activite } from "./activite"; //En attente du model


export interface GroupeCours {
  id: number;
  nom: string;
  enseignant?: Enseignant; //contient l'id du prof
  etudiants?: Array<Etudiant>; //contient les id des eleves
  activities?: Array<Activite>; //contient les id des travaux
  sn: number;
  lien: string;
  campus: string;
  code: string;
  numgroupe: number;
  enseignantId: number;
  archiver: boolean;
  etudiantIdBloquer: Array<number>; //contient les id des etudiant qui ne devrait pas etre dans le groupe et qui cherche tout de meme a rejoindre le groupe
}
