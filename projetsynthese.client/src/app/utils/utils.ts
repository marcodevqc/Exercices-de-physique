/**
   * Function qui s'occupe d'avoir une lettre selon son équivalant en numéro
   * dans la table de codes ASCII.
   * @param numero Numero a additioner pour avoir la lettre suivante
   * @returns La ou les lettre correspondant au numéro
   */
export function avoirLettreFromNumero(numero: number): string {
  const base = 97;
  let resultat = '';

  while (numero >= 0) {
    resultat = String.fromCharCode(base + (numero % 26)) + resultat;
    numero = Math.floor(numero / 26) - 1;
  }

  return resultat;
}
