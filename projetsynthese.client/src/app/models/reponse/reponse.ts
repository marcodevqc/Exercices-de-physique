export interface Reponse {
  $type: TypeReponse;
  id: number;
  valeur: string;
}

export enum TypeReponse {
  Deroulante = "deroulante",
  Numerique = "numerique",
  Troue = "troue",
  Choix = "choix"
}
