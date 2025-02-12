using System.ComponentModel.DataAnnotations;

namespace ProjetSynthese.Server.Models.Reponse
{
    public class ReponseNumerique : ReponseBase
    {
        // Marge d'erreur
        [Display(Name = "Marge d'erreur")]
        public float? MargeErreur { get; set; }

        // Chiffre après la virgule
        [Display(Name = "Chiffres après la virgule")]
        public int? ChiffreApresVirgule { get; set; }

        [Display(Name = "Variable de la réponse de la question")]
        public string? variable { get; set; }

        [Display(Name = "Unité de la réponse de la question")]
        public string? unite { get; set; }

        public override object Clone()
        {
            ReponseNumerique clone = (ReponseNumerique)CloneBase();
            clone.MargeErreur = MargeErreur;
            clone.ChiffreApresVirgule = ChiffreApresVirgule;
            return clone;
        }
    }
}
