import { Reponse } from "./reponse";

export interface ReponseChoix extends Reponse {
  position?: number;
  isAnswer: boolean;
}
