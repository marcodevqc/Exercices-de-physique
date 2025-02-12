namespace ProjetSynthese.Server.Models.DTOs
{
    public class UpdateAdminRoleDto
    {
        public string UtilisateurId { get; set; } = string.Empty;
        public bool IsAdmin { get; set; }
    }
}
