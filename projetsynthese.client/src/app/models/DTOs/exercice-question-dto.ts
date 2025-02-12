import { Exercice } from "../exercice";
import { Question } from "../question/question";

export interface ExerciceQuestionDto {
  exercice: Exercice;
  listeQuestions?: Question[];
}
