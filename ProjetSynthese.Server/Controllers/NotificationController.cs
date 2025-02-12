using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;

namespace ProjetSynthese.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class NotificationController : ControllerBase
    {
        private readonly MyDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;

        public NotificationController(MyDbContext context, UserManager<IdentityUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }


        [HttpGet]
        public async Task<IActionResult> GetListNotificationsAsync()
        {
            try
            {
                var utilisateur = await _userManager.GetUserAsync(User);

                // Vérifiez si l'utilisateur est nul avant d'accéder à ses propriétés
                if (utilisateur == null)
                {
                    return StatusCode(403, "Veuillez vous connecter.");
                }

                var utilisateurId = utilisateur?.Id;

                if (utilisateurId == null)
                {
                    return StatusCode(403, "Veuillez vous connecter.");
                }

                Etudiant etudiant = await _context.Etudiants.FirstOrDefaultAsync(e => e.UtilisateurId == utilisateurId);
                if(etudiant == null)
                {
                    Enseignant enseignant = await _context.Enseignants.FirstOrDefaultAsync(e => e.UtilisateurId == utilisateurId);
                    if (enseignant == null)
                    {
                        return StatusCode(500, "Erreur durant la récupération des notifications");
                    }
                    var notifications = await _context.Notifications
                    .Include(n => n.Activite).Where(n => n.EnseignantId == enseignant.Id )
                    .ToListAsync();
                    return Ok(notifications);
                }
                else {
                    var notifications = await _context.Notifications
                    .Include(n => n.Activite).Where(n => n.EtudiantId == etudiant.Id)
                    .ToListAsync();
                    return Ok(notifications);
                }
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des notifications.");
            }
        }

        [HttpGet("vu/{id}")]
        public async Task<IActionResult> MarquerNotificationVuAsync(int id)
        {
            try
            {
                // Attendre la résolution de la tâche pour obtenir l'objet notification
                var notification = await _context.Notifications.FirstOrDefaultAsync(n => n.Id == id);

                if (notification != null)
                {
                    notification.Vu = true; // Mettre à jour la propriété Vu

                    // Sauvegarder les modifications dans la base de données
                    await _context.SaveChangesAsync();

                    return Ok(notification);
                }

                return NotFound("Notification introuvable."); // Retourner une erreur 404 si non trouvée
            }
            catch (Exception ex)
            {
                // Retourner une erreur 500 en cas de problème
                return StatusCode(500, $"Une erreur est survenue : {ex.Message}");
            }
        }


        [HttpGet("{id}", Name = "GetNotification")]
        public async Task<ActionResult<Notification>> GetNotificationAsync(int id)
        {
            try
            {
                var notification = await _context.Notifications
                    .FirstOrDefaultAsync(n => n.Id == id);

                if (notification == null)
                {
                    return NotFound("Aucune notification trouvée avec cet id.");
                }

                return Ok(notification);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de la notification.");
            }
        }

        [HttpPost]
        public async Task<IActionResult> AddNotificationAsync([FromBody] Notification notification)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                await _context.Notifications.AddAsync(notification);
                await _context.SaveChangesAsync();

                return CreatedAtAction("GetNotification", new { id = notification.Id }, notification);
            }
            catch (DbUpdateException)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'ajout de la notification.");
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur inattendue est survenue.");
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteNotificationAsync(int id)
        {
            try
            {
                Notification notification = await _context.Notifications.FirstOrDefaultAsync(n => n.Id == id);
                if (notification == null)
                {
                    return NotFound();
                }

                RappelActivite rappel = await _context.RappelsActivite.FirstOrDefaultAsync(r => r.NotificationId == notification.Id);

                // si un rappel est associé a la notification on le supprime
                if (rappel != null)
                {
                   _context.RappelsActivite.Remove(rappel);
                }

                _context.Notifications.Remove(notification);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException)
            {
                return StatusCode(500, "Une erreur est survenue lors de la suppression de la notification.");
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur inattendue est survenue.");
            }
        }
    }
}
