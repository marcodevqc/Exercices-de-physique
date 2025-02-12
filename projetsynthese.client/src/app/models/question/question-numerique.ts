import { ReponseNumerique } from "../reponse/reponse-numerique";
import { Question } from "./question";

export interface QuestionNumerique extends Question {
  reponses: ReponseNumerique[];
}
