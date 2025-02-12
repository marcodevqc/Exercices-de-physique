namespace ProjetSynthese.Server.Models.DTOs
{
    public class EtudiantDTO
    {
        public int Id { get; set; }
        public string UtilisateurId { get; set; }
        public IdentityUserDto? Utilisateur { get; set; }
        public string NumeroEtudiant { get; set; }
        public string Nom { get; set; }
        public string Prenom { get; set; }
        public List<GroupeCoursDto>? Cours { get; set; }
    }
}
