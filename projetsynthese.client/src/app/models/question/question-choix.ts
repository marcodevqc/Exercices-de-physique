import { ReponseChoix } from "../reponse/reponse-choix";
import { Question } from "./question";

export interface QuestionChoix extends Question {
  reponses?: ReponseChoix[];
}
