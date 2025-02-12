using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Services;

namespace ProjetSynthese.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StatusController : ControllerBase
    {
        private readonly IStatusService _statusService;
        private readonly UserManager<IdentityUser> _userManager;

        public StatusController(UserManager<IdentityUser> userManager, IStatusService statusService)
        {
            _statusService = statusService;
            _userManager = userManager;
        }

        // Envoie le status d'une activité et ses exercices
        [Authorize(Roles = "Etudiant")]
        [HttpGet("{activiteId}/statusActivite", Name = "GetStatusActivite")]
        public async Task<IActionResult> GetActiviteStatusAsync(int activiteId)
        {
            try {
                // Accède à l'id de l'utilisateur
                var utilisateur = await _userManager.GetUserAsync(User);
                var utilisateurId = utilisateur?.Id;

                if (utilisateurId == null)
                {
                    return StatusCode(403, "Veuillez-vous connecter.");
                }

                // Génère le status
                var statusActivite = await _statusService.GenerateStatusActiviteAsync(activiteId, utilisateurId);

                if (statusActivite == null)
                {
                    return NotFound("Activité pas trouvée.");
                }

                return Ok(statusActivite);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de l'accès au status de l'activité.", Error = ex.Message });
            }
        }

        // Retourne le status des activité d'un utilisateur
        [Authorize(Roles = "Etudiant")]
        [HttpGet("statusActivites", Name = "GetStatusActivites")]
        public async Task<IActionResult> GetActivitesStatusAsync()
        {
            try {
                // Accède à l'id de l'utilisateur
                var utilisateur = await _userManager.GetUserAsync(User);
                var utilisateurId = utilisateur?.Id;

                if (utilisateurId == null)
                {
                    return StatusCode(403, "Veuillez-vous connecter.");
                }

                // Génère le status
                var statusActivites = await _statusService.GenerateStatusActivitesAsync(utilisateurId);
                return Ok(statusActivites);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de l'accès au status des activités.", Error = ex.Message });
            }
        }

        // Envoie les status d'exercice
        [Authorize(Roles = "Etudiant")]
        [HttpGet("{exerciceId}/statusExercice", Name = "GetStatusExercice")]
        public async Task<IActionResult> GetExerciceStatusAsync(int exerciceId)
        {
            try {
                // Accède à l'id de l'utilisateur
                var utilisateur = await _userManager.GetUserAsync(User);
                var utilisateurId = utilisateur?.Id;

                if (utilisateurId == null)
                {
                    return StatusCode(403, "Veuillez-vous connecter.");
                }

                // Génère le status
                var statusExercice = await _statusService.GenerateStatusExerciceAsync(exerciceId, utilisateurId);

                if (statusExercice == null)
                {
                    return NotFound("Exercice pas trouvée.");
                }

                return Ok(statusExercice);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de l'accès au status de l'exercice.", Error = ex.Message });
            }
        }

        [HttpGet("{activiteId}/exerciseCounts", Name = "GetExerciseCountsByStatus")]
        [Authorize(Roles = "Etudiant")]
        public async Task<IActionResult> GetExerciseCountsByStatusAsync(int activiteId)
        {
            try
            {
                // Accède à l'id de l'utilisateur
                var utilisateur = await _userManager.GetUserAsync(User);
                var utilisateurId = utilisateur?.Id;

                if (utilisateurId == null)
                {
                    return StatusCode(403, "Veuillez-vous connecter.");
                }

                // Trouve le nombre d'exercice fait par status
                var counts = await _statusService.GetExerciseCountsByStatusAsync(activiteId, utilisateurId);

                if (counts == null)
                {
                    return NotFound(new { Message = $"Aucune donnée de statut trouvée pour l'activité avec l'ID {activiteId}." });
                }

                (int nonCommence, int enCours, int termine) = counts.Value;
                return Ok(new { NonCommence = nonCommence, EnCours = enCours, Termine = termine });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de la récupération des comptes d'exercices par statut pour l'activité.", Error = ex.Message });
            }
        }

        //TODO: Cette methode je vais probablement la supprimer dans le futur(wm)
        [HttpGet("totalExerciseCounts", Name = "GetTotalExerciseCountsByStatus")]
        [Authorize(Roles = "Etudiant")]
        public async Task<IActionResult> GetTotalExerciseCountsByStatusAsync()
        {
            try
            {
                var totalCounts = await _statusService.GetTotalExerciseCountsByStatusAsync();

                if (totalCounts == null)
                {
                    return NotFound(new { Message = "Aucune donnée de statut trouvée pour les exercices." });
                }

                (int totalNonCommence, int totalEnCours, int totalTermine) = totalCounts.Value;
                return Ok(new { TotalNonCommence = totalNonCommence, TotalEnCours = totalEnCours, TotalTermine = totalTermine });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de la récupération des comptes totaux d'exercices par statut.", Error = ex.Message });
            }
        }

        /// <summary>
        /// Méthode qui s'occupe de retourner une liste qui répresente les statistiques pour chaque groupe.
        /// </summary>
        /// <returns>Les stats de l'enseignant ou une exption d'authorization ou une exeption générique</returns>
        [Authorize(Roles = "Enseignant")]
        [HttpGet("statusEnseignant", Name = "GetStatusActivitesEnseignant")]
        public async Task<IActionResult> GetActivitesStatusEnseignantAsync()
        {
            try
            {
                // Récupérer l'utilisateur connecté
                var utilisateur = await _userManager.GetUserAsync(User);
                if (utilisateur == null)
                {
                    return StatusCode(403, "Veuillez vous connecter.");
                }

                // Appeler le service pour obtenir les statistiques
                var statsParGroupe = await _statusService.GetActiviteStatsByGroupForEnseignantAsync(utilisateur.Id);
                return Ok(statsParGroupe);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de l'accès au statut des activités.", Error = ex.Message });
            }
        }

    }
}
