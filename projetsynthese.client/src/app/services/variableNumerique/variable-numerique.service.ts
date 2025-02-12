/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class VariableNumeriqueService {



  private variablesMap = new Map<string, string>();
  private keyboardSessions: Record<string, any> = {}; // Sauvegarde des mémoires du clavier

  // ajouter ou modifier une variable
  addOrUpdateVariable(name: string, value: string): void {
    const trimmedName = name.trim();
    const trimmedValue = value.trim();

    if (trimmedName && trimmedValue) {
      this.variablesMap.set(trimmedName, trimmedValue);
    }
  }

  // retirer une variable
  removeVariable(name: string): void {
    const trimmedName = name.trim();
    if (this.variablesMap.has(trimmedName)) {
      this.variablesMap.delete(trimmedName);
    }
  }

  // Prendre toutes les variables
  getVariables(): { name: string; value: string }[] {
    const variables = Array.from(this.variablesMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));
    return variables;
  }


  /**
    * Sauvegarde ou met à jour la mémoire complète du clavier.
    * @param whereIsRTB - Identifiant du champ (ex: "enonce", "solution-1").
    * @param keyboardMemory - Objet complet de la mémoire du clavier.
    */
  addOrUpdateKeyboardSession(whereIsRTB: string, keyboardMemory: any): void {
    if (!whereIsRTB || !keyboardMemory) {
      console.error("whereIsRTB et keyboardMemory sont requis pour sauvegarder.");
      return;
    }

    this.keyboardSessions[whereIsRTB] = keyboardMemory; // Sauvegarde la mémoire entière
    console.log('Session mémoire mise à jour:', { whereIsRTB, keyboardMemory });
  }

  /**
   * Récupère une mémoire du clavier associée à un identifiant.
   * @param whereIsRTB - Identifiant pour récupérer la session.
   * @returns La mémoire du clavier sauvegardée.
   */
  getKeyboardSession(whereIsRTB: string): any | null {
    return this.keyboardSessions[whereIsRTB] || null;
  }

  /**
   * Affiche toutes les mémoires sauvegardées (pour débogage).
   */
  getAllSessions(): void {
    console.log('Toutes les mémoires du clavier:', this.keyboardSessions);
  }

  /**
   * Supprime une session spécifique.
   * @param whereIsRTB - Identifiant de la session.
   */
  deleteKeyboardSession(whereIsRTB: string): void {
    if (this.keyboardSessions[whereIsRTB]) {
      delete this.keyboardSessions[whereIsRTB];
      console.log('Session supprimée:', whereIsRTB);
    }
  }
  clearAllKeyboardSessions(): void {
    this.keyboardSessions = {}; // Reset all saved sessions
    console.log("All keyboard memory sessions have been cleared.");
  }

  clearVariables(): void {
    this.variablesMap.clear(); // Assuming 'variables' is the list in your service
    console.log('Liste des variables dans le service réinitialisée.');
  }
}
