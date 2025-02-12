import { ReponseDeroulante } from "../reponse/reponse-deroulante";
import { Question } from "./question";

export interface QuestionDeroulante extends Question {
  reponses?: ReponseDeroulante[];
  reponseTexte?: string;
}
