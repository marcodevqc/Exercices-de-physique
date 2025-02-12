import { Injectable } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import katex from 'katex';
import { Variable } from '../../models/variable';
import { ConstantesUnitesService } from '../../services/constantesUnites/constantes-unites.service';
import { ExerciceInstance } from '../../models/exercice-instance';
import { Exercice } from '../../models/exercice';
import { tap } from 'rxjs/operators';
import { BehaviorSubject, Observable } from 'rxjs';
//import DOMPurify from 'dompurify';

@Injectable({
  providedIn: 'root'
})
export class KatexVariableRenderService {

  private constantesSubject = new BehaviorSubject<Record<string, string>>({});
  constantes$: Observable<Record<string, string>> = this.constantesSubject.asObservable();

  constructor(private sanitizer: DomSanitizer, private constantesService: ConstantesUnitesService) {
    this.loadConstantes();
  }


  /**
   * Charge les constantes depuis l'API et les stocke en mémoire.
   */
  public async loadConstantes(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.constantesService.getConstantes().subscribe({
        next: (data) => {
          const constantes = data.reduce((acc, constante) => {
            acc[constante.nom] = constante.unite
              ? `${constante.max} ${constante.unite}`.trim()
              : `${constante.max}`; // If no unit, just use the value
            return acc;
          }, {} as Record<string, string>);

          //console.log('Loaded Constants:', constantes);
          this.constantesSubject.next(constantes); // Update BehaviorSubject
          resolve();
        },
        error: (err) => {
          console.error('Erreur lors du chargement des constantes :', err);
          reject(err);
        }
      });
    });
  }

  /**
   * Retrieves constants as an observable (useful for components).
   */
  getConstantes(): Observable<Record<string, string>> {
    if (!this.constantesSubject.getValue()) {
      // Load constants if not already loaded
      this.loadConstantes().catch((error) => {
        console.error('Error loading constants:', error);
      });
    }

    return this.constantes$.pipe(
      tap((constants) => {
        if (!constants) {
          console.warn('Constants not yet fully loaded.');
        }
      })
    );
  }

  private isLoadingConstants = false;

  getConstantesTwo(): Observable<Record<string, string>> {
    // Check if constants are already being loaded
    if (!this.isLoadingConstants && Object.keys(this.constantesSubject.getValue()).length === 0) {
      this.isLoadingConstants = true; // Prevent multiple simultaneous loads

      // Trigger loading constants
      this.loadConstantes()
        .then(() => {
          this.isLoadingConstants = false; // Reset flag after successful load
        })
        .catch((error) => {
          console.error('Error loading constants:', error);
          this.isLoadingConstants = false; // Reset flag even on error
        });
    }

    return this.constantes$.pipe(
      tap((constants) => {
        if (Object.keys(constants).length === 0) {
          console.warn('Constants not yet fully loaded.');
        }
      })
    );
  }

  /**
   * Rend un texte en remplaçant les variables et les constantes avec un modèle flexible.
   * @param textToRender - Texte à traiter.
   * @param variables - Dictionnaire des variables (nom → valeur).
   * @returns Texte sécurisé avec variables remplacées et KaTeX rendu.
   */
  render(texte: string, variablesDict: Record<string, string>): SafeHtml {
    //const sanitizedTexte = this.sanitizeForDisplay(texte);
    const constantes = this.constantesSubject.getValue() || {}; 
    // Combiner les constantes avec les variables
    const combinedDict = { ...constantes, ...variablesDict };

    //const sanitizedDict = Object.fromEntries(
    //  Object.entries(combinedDict).map(([key, value]) => [key, this.sanitizeForDisplay(value)])
    //);


    //console.log('Final Combined Dictionary (Variables + Constants):', combinedDict);

    // Remplacer les variables et les constantes dans le texte
    const renderedText = this.replaceVariablesAndRenderKaTeX(texte, combinedDict);

    return this.sanitizer.bypassSecurityTrustHtml(renderedText);
  }

  /**
  * Sanitize input strings to prevent XSS attacks using DOMPurify.
  * @param input - les inputs a purifié
  * @returns string purifié
  */
  //sanitizeForDisplay(input: string): string {
  //  // Utiliser DOMPurify pour sanitizer les outputs pour s'assurer que l'affichage est sécuritaire
  //  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  //}
  /**
   * Extrait les variables d'un ExerciceInstance en un dictionnaire clé-valeur.
   * @param exerciceInstance - Modèle contenant les instances de variables.
   * @returns Un dictionnaire avec les noms des variables et leurs valeurs.
   */
  extractVariablesFromExerciceInstanceWithNames(
    exerciceInstance: ExerciceInstance,
    exerciceSelectionner: Exercice
  ): Record<string, string> {
    const variablesDict: Record<string, string> = {};

    // Iterate over variables in ExerciceSelectionner
    exerciceSelectionner.variables?.forEach((variable) => {
      // Find the matching VariableInstance in ExerciceInstance
      const variableInstance = exerciceInstance.variablesInstance?.find(
        (instance) => instance.variableId === variable.id
      );

      if (variableInstance) {
        // Map the variable name (nom) to the instance value with units
        variablesDict[variable.nom] = `${variableInstance.valeur} ${variable.unite ?? ''}`.trim();
      }
    });

    return variablesDict;
  }


  /**
   * Extrait les variables d'une liste de Variable en un dictionnaire clé-valeur.
   * @param variables - Liste des objets Variable.
   * @returns Un dictionnaire avec les noms des variables et leurs valeurs minimales.
   */
  extractVariablesFromVariableList(variables: Variable[]): Record<string, string> {
    return variables.reduce((acc, variable) => {
      if (variable.nom && variable.min !== undefined) {
        acc[variable.nom] = `${variable.min} ${variable.unite ?? ''}`.trim();
      }
      return acc;
    }, {} as Record<string, string>);
  }


  /**
   * Remplace les variables et rend les expressions KaTeX dans un texte.
   * @param texte - Texte contenant des variables et/ou des expressions KaTeX.
   * @param variablesDict - Dictionnaire des variables et leurs valeurs.
   * @returns Texte avec variables remplacées et KaTeX rendu.
   */
  private replaceVariablesAndRenderKaTeX(texte: string, variablesDict: Record<string, string>): string {
    const latexPattern = /\{\$\$\s*\{(.+?)\}\s*\$\$\}/g;

    // Duplicate the dictionary: with and without units
    const variablesDictWithUnits = { ...variablesDict };
    const variablesDictWithoutUnits: Record<string, string> = {};

    // Strip units for the dictionary without units
    Object.keys(variablesDict).forEach(key => {
      const valueParts = variablesDict[key].trim().split(' ');
      const value = valueParts[0];
      const unit = valueParts[1];

      variablesDictWithUnits[key] = unit && unit !== 'N/A' ? `${value} ${unit}` : value;
      variablesDictWithoutUnits[key] = value;
    });


    // Step 1: Process KaTeX blocks FIRST (exclude units)
    let updatedText = texte.replace(latexPattern, (match: string, latexCode: string): string => {
      const renderedLatex = latexCode.replace(/§(.*?)§/g, (varMatch: string, variableName: string): string => {
        const replacement = variablesDictWithoutUnits[variableName]?.trim();
        if (replacement === undefined) {
          console.warn(`KaTeX Variable ${variableName} not found in variablesDictWithoutUnits`);
          return varMatch; // Keep the original placeholder
        }
        return replacement; // Replace with value only (no unit)
      });

      try {
        return katex.renderToString(renderedLatex, {
          throwOnError: false,
          displayMode: false
        });
      } catch (error) {
        console.error('Erreur lors du rendu KaTeX :', error);
        return `<span class="text-danger">Invalid LaTeX: ${latexCode}</span>`;
      }
    });

    // Step 2: Process variables outside of KaTeX (include units)
    updatedText = updatedText.replace(/§(.*?)§/g, (match: string, variableName: string): string => {
      const replacement = variablesDictWithUnits[variableName]?.trim();
      if (replacement === undefined) {
        console.warn(`Variable ${variableName} not found in variablesDictWithUnits`);
        return match; // Keep the original placeholder
      }
      return replacement; // Replace with the value + unit
    });

    return updatedText;
  }
}
