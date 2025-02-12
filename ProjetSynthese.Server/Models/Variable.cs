using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Diagnostics.CodeAnalysis;
using System.Text.Json.Serialization;

namespace ProjetSynthese.Server.Models
{
    public class Variable
    {
        //a prendre en compte ----
        //il existe des constantes qui ne sont pas associée à des exercices 
        //todo ajouter une valeur nullable qu'elle est une constante

        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Le nom de la variable est obligatoire.")]
        [Display(Name = "Nom de la variable")]
        public string Nom { get; set; } = string.Empty;

        // Valeur minimum de la variable
        [Display(Name = "Valeur minimum")]
        [Range(float.MinValue, float.MaxValue, ErrorMessage = "La valeur minimum doit être un nombre valide.")]
        public float Min { get; set; }

        // Valeur maximum de la variable
        [Display(Name = "Valeur maximum")]
        [Range(float.MinValue, float.MaxValue, ErrorMessage = "La valeur maximum doit être un nombre valide.")]
        public float Max { get; set; }

        // Increments possible de la variable lorsque généré
        [Display(Name = "Increment")]
        [DefaultValue(0.01f)]
        public float Increment { get; set; }

        [Display(Name = "Unite de mesure")]
        public string? Unite { get; set; }




        // Liste des plages à exclure
        [Display(Name = "Plages à exclure")]
        public List<ExcludeRange>? ExcludeRanges { get; set; }

        //pas associée a une exercice
        //pas définie comme une constant par l'enseignant (fait automatiquement sur une page différente)
        //
        [Display(Name = "Est une constante")]
        [DefaultValue(false)] // par défaut a false
        public bool IsConstant { get; set; }


        //exercice id nullable car exercice est aussi nullable
        [Display(Name = "ID de l'exercice")]
        public int? ExerciceId { get; set; }

        // Propriétés de navigation
        [JsonIgnore]
        [Display(Name = "Exercice associé")]
        public Exercice? Exercice { get; set; }

        [JsonIgnore]
        [Display(Name = "Variable instancier associé")]
        public List<VariableInstance>? VariablesInstance { get; set; }
    }
}
