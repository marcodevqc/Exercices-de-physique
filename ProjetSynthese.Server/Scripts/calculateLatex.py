import sys
import json
import logging
from sympy import symbols
from sympy.parsing.latex import parse_latex
from sympy.parsing.latex.errors import LaTeXParsingError
import re
import base64
from pathlib import Path
import os

# Configuration du logging
log_dir = Path(__file__).parent / "logs"
log_dir.mkdir(exist_ok=True)

logging.basicConfig(
   filename=log_dir / "latex_calculator.log",
   level=logging.INFO,
   format='%(asctime)s - %(levelname)s - %(message)s'
)

def replace_variable(match, values):
   # Récupère le nom de la variable dans le match
   var_name = match.group(1)
   return f"({str(values.get(var_name, match.group(0)))})"

def calculerLatex(json_base64):
   # Log du début du calcul
   logging.info(f"Début du calcul avec données encodées: {json_base64}")
   
   try:
       # Décodage des données base64 en JSON
       json_string = base64.b64decode(json_base64).decode('utf-8')
       logging.info(f"Données JSON décodées: {json_string}")
       
       # Parse du JSON
       data = json.loads(json_string)
       expressionLatex = data['Expression']
       values = data.get('Symboles', {})
       
       # Log des données d'entrée
       logging.info(f"Expression LaTeX reçue: {expressionLatex}")
       logging.info(f"Variables reçues: {values}")
       
       # Remplacement des variables dans l'expression
       expressionLatex = re.sub(r'§(.*?)§', lambda match: replace_variable(match, values), expressionLatex)
       logging.info(f"Expression après substitution des variables: {expressionLatex}")
       
       # Conversion et calcul
       expression = parse_latex(expressionLatex)
       total = expression.evalf()
       
       # Log du résultat
       logging.info(f"Résultat calculé: {total}")
       return str(total)
       
   except Exception as e:
       # Log des erreurs
       logging.error(f"Erreur pendant le calcul: {str(e)}")
       raise

if __name__ == "__main__":
   # Vérification des arguments
   if len(sys.argv) != 2:
       logging.error("Erreur: Arguments manquants")
       raise SystemExit("Erreur: Le script nécessite un argument")
   else:
       try:
           # Exécution du calcul
           resultat = calculerLatex(sys.argv[1])
           print(resultat, end="")
       except Exception as e:
           # Log des erreurs fatales
           logging.error(f"Erreur fatale durant l'exécution: {str(e)}")
           raise