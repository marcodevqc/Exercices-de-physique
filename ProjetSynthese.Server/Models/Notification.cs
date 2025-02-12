using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ProjetSynthese.Server.Models
{
    public class Notification
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Le message est obligatoire.")]
        [Display(Name = "Message")]
        public string Message { get; set; }

        [Display(Name = "Identifiant de l'activité associée")]
        public int? ActiviteId { get; set; }

        [Display(Name = "Date de notification")]
        public DateTime? Date { get; set; }

        // Propriétés de navigation
        [Display(Name = "Activité associée")]
        public Activite? Activite { get; set; }

        [JsonIgnore]
        public Enseignant? Enseignant { get; set; }
        public int? EnseignantId { get; set; } // Clé étrangère pour Enseignant

        [JsonIgnore]
        public Etudiant? Etudiant { get; set; }
        public int? EtudiantId { get; set; } // Clé étrangère pour Etudiant

        [Display(Name = "Notification vue")]
        public bool Vu {  get; set; }
        public string? Lien {  get; set; }

        [JsonIgnore]
        // Propriété de navigation pour RappelActivite
        public RappelActivite? RappelActivite { get; set; }
    }
}
