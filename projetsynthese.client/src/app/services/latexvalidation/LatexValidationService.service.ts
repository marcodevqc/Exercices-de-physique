import { Injectable } from '@angular/core';
import katex from 'katex';

interface ValidationResult {
  isValid: boolean;
  renderedFormula: string;
  error?: string;
  calculable?: boolean;
  variables?: string[];
}

@Injectable({
  providedIn: 'root'
})
/**
 * Validation simple de latex
 */
export class LatexValidationService {
  private readonly delimiters: Record<string, string> = {
    '\\{': '\\}',
    '\\[': '\\]',
    '\\(': '\\)',
    '{': '}',
    '[': ']',
    '(': ')'
  };

  validateAndRenderLatex(expression: string): ValidationResult {
    if (!expression.trim()) {
      return {
        isValid: false,
        renderedFormula: '',
        error: 'LaTeX expression cannot be empty.',
        calculable: false,
        variables: []
      };
    }

    try {
      // extraire les variables
      const variables = this.extractVariables(expression);

      // Remplace §variable§ par selement la variable pour la verification
      const processedExpression = expression.replace(/§([^§]+)§/g, '$1');

      const validBasicExpression = /^[0-9\s+\-*/§a-zA-Z]+$/.test(processedExpression);

      if (!validBasicExpression && !this.isJustNumber(processedExpression)) {
        katex.renderToString(processedExpression, { throwOnError: true });
      }

      const rendered = katex.renderToString(processedExpression, {
        throwOnError: true,
        displayMode: true
      });

      return {
        isValid: true,
        renderedFormula: rendered,
        calculable: true,
        variables: variables
      };

    } catch (error) {
      return {
        isValid: false,
        renderedFormula: '',
        error: this.formatKatexError(error),
        calculable: false,
        variables: []
      };
    }
  }

  private isJustNumber(expression: string): boolean {
    const numberRegex = /^\s*-?\d*\.?\d+(?:[eE][-+]?\d+)?\s*$/;
    return numberRegex.test(expression.trim());
  }

  private extractVariables(expression: string): string[] {
    const variableRegex = /§([^§]+)§/g;
    const variables = new Set<string>();
    let match;

    while ((match = variableRegex.exec(expression)) !== null) {
      variables.add(match[1]);
    }

    return Array.from(variables).sort();
  }

  private formatKatexError(error: any): string {
    const errorMessage = error.message || 'Unknown error';
    const errorMap: { [key: string]: string } = {
      'KaTeX parse error': 'LaTeX syntax error',
      'Mismatched delimiters': 'Mismatched brackets or parentheses',
      'Unclosed delimiters': 'Unclosed brackets or parentheses',
      'Expected \'}\' but got': 'Missing closing brace',
      'Invalid delimiter': 'Invalid delimiter',
      'Double superscript': 'Double superscript is not allowed',
      'Double subscript': 'Double subscript is not allowed',
           // Erreur generale
      'Unexpected end of input': 'Accolade manquante',
      'Expected \'&\' or \\\\ or \\cr or \\end': 'Structure de tableau incorrecte',
      'Invalid math operator': 'Opérateur mathématique invalide',
      'Missing \'{\' or \'}\'': 'Accolade manquante',
      'Too many subscripts': 'Trop d\'indices',
      'Unknown command': 'Commande LaTeX inconnue',
      'Extra close brace': 'Accolade fermante superflue',
      'Missing close brace': 'Accolade fermante manquante',
      'expected \'}\'': 'Accolade manquante',
      'exptected \'}\'': 'Accolade manquante',
      'Missing open brace': 'Accolade ouvrante manquante',
      'Mismatched environment': 'Environnement LaTeX mal apparié',

      // Erreurs de structure mathématique
      'Missing argument': 'Argument manquant dans la fonction',
      'Invalid fraction': 'Structure de fraction invalide',
      'Invalid square root': 'Structure de racine carrée invalide',
      'Invalid matrix dimensions': 'Dimensions de matrice invalides',
      'Missing or extra &': 'Alignement de colonnes incorrect',
      'Invalid integral': 'Structure d\'intégrale invalide',
      'Invalid sum limits': 'Limites de sommation invalides',
      'Invalid product limits': 'Limites de produit invalides',
      'Missing limits': 'Limites manquantes',

      // Erreurs spécifiques aux sciences
      'Invalid chemical formula': 'Formule chimique invalide',
      'Invalid unit combination': 'Combinaison d\'unités invalide',
      'Invalid quantum notation': 'Notation quantique invalide',
      'Invalid electron configuration': 'Configuration électronique invalide',
      'Invalid orbital notation': 'Notation d\'orbitale invalide',
      'Invalid reaction arrow': 'Flèche de réaction invalide',
      'Invalid state notation': 'Notation d\'état invalide',
      'Invalid equilibrium arrow': 'Flèche d\'équilibre invalide',
      'Invalid resonance arrow': 'Flèche de résonance invalide',
      'Invalid charge balance': 'Équilibre des charges incorrect',

      // Erreurs d'unités et de mesures
      'Invalid unit prefix': 'Préfixe d\'unité invalide',
      'Invalid unit power': 'Puissance d\'unité invalide',
      'Invalid dimension': 'Dimension physique invalide',
      'Invalid conversion': 'Conversion d\'unités invalide',
      'Invalid scientific notation': 'Notation scientifique invalide',
      'Invalid uncertainty notation': 'Notation d\'incertitude invalide',

      // Erreurs de notation mathématique avancée
      'Invalid tensor notation': 'Notation tensorielle invalide',
      'Invalid vector notation': 'Notation vectorielle invalide',
      'Invalid partial derivative': 'Dérivée partielle invalide',
      'Invalid differential': 'Différentielle invalide',
      'Invalid limit notation': 'Notation de limite invalide',
      'Invalid series notation': 'Notation de série invalide',
      'Invalid operator spacing': 'Espacement d\'opérateur incorrect',
      'Invalid bracket pair': 'Paire de crochets invalide',
      'Invalid parenthesis pair': 'Paire de parenthèses invalide',

      // Erreurs de formatage et de style
      'Invalid font command': 'Commande de police invalide',
      'Invalid spacing command': 'Commande d\'espacement invalide',
      'Invalid alignment': 'Alignement invalide',
      'Invalid size specification': 'Spécification de taille invalide',
      'Invalid color specification': 'Spécification de couleur invalide',
      'Invalid style command': 'Commande de style invalide',
      'Invalid box command': 'Commande de boîte invalide',

      // Erreurs de notation spécifiques à la physique
      'Invalid momentum notation': 'Notation de moment invalide',
      'Invalid wave function': 'Fonction d\'onde invalide',
      'Invalid Dirac notation': 'Notation de Dirac invalide',
      'Invalid field tensor': 'Tenseur de champ invalide',
      'Invalid operator hat': 'Chapeau d\'opérateur invalide',
      'Invalid commutator': 'Commutateur invalide',
      'Invalid expectation value': 'Valeur moyenne invalide',
      'Invalid statistical average': 'Moyenne statistique invalide',

      // Erreurs générales de contenu
      'Undefined symbol': 'Symbole non défini',
      'Invalid expression': 'Expression invalide',
      'Syntax error': 'Erreur de syntaxe',
      'Parse error': 'Erreur d\'analyse',
      'Unknown symbol': 'Symbole inconnu',
      'Invalid argument': 'Argument invalide',
      'Missing operator': 'Opérateur manquant',
      'Invalid equation': 'Équation invalide'

    };

    for (const [key, value] of Object.entries(errorMap)) {
      if (errorMessage.includes(key)) {
        return `${value}: ${errorMessage}`;
      }
    }

    return `LaTeX syntax error: ${errorMessage}`;
  }
}
