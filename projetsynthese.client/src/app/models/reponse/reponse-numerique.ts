import { Reponse } from "./reponse";

export interface ReponseNumerique extends Reponse {
  margeErreur?: number
  chiffreApresVirgule?: number
  variable?: string
  unite?: string
}
