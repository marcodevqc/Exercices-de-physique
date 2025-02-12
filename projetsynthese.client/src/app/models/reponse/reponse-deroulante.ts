import { Reponse } from "./reponse";

export interface ReponseDeroulante extends Reponse {
  positionTexte?: number;
  isAnswer: boolean;
}
