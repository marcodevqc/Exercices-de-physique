import { SafeHtml } from "@angular/platform-browser";

export interface Indice {
  id: number;
  indiceText: string;  
  indiceTextAffichage?: SafeHtml;  // pour affichage seulement ne pas passer au serveur
  essaies: number;     
  questionId: number;  
}
