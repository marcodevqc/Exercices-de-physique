import { ExerciceInstance } from "./exercice-instance";
import { Variable } from "./variable";

export interface VariableInstance {
  id?: number;

  exerciceInstanceId: number;
  variableId: number;
  valeur: number; 

  exerciceInstance?: ExerciceInstance;
  variable?: Variable;
}
