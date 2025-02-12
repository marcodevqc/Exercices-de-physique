import { Exercice } from "./exercice";
import { VariableInstance } from "./variable-instance";
import { ExcludeRange } from "./excluderange";
export interface Variable {
  id?: number;

  nom: string;        // si = 'd'
  min: number;        // si =  1
  max: number;        // si =  2
  increment: number;  // si =  0.4
  unite?: string;     // si =  'm'
  // 'd' peut etre : 1m, 1.4m ou 1.8
  // ou 1.2, 1.6, ou 2.0 ?

  exerciceId?: number;
  exercice?: Exercice;
  isConstant?: boolean; // pour les constantes
  variablesInstance?: VariableInstance[];

  excludeRanges?: ExcludeRange[];
}
