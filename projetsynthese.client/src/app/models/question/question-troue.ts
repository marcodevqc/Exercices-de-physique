import { ReponseTroue } from "../reponse/reponse-troue";
import { Question } from "./question";

export interface QuestionTroue extends Question {
  reponses?: ReponseTroue[];
  reponseTexte?: string;
}
