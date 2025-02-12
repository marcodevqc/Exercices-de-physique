using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.DTOs;
using ProjetSynthese.Server.Models.Reponse;

namespace ProjetSynthese.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EnseignantController : ControllerBase
    {
        private readonly MyDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;
        private readonly IMapper _mapper;

        public EnseignantController(MyDbContext context, UserManager<IdentityUser> userManager, IMapper mapper)
        {
            _mapper = mapper;
            _context = context;
            _userManager = userManager;
        }

        // GET: api/Enseignant
        [HttpGet]
        public async Task<IActionResult> GetAllEnseignantsAsync()
        {
            try
            {
                var entities = await _context.Enseignants.ToListAsync();
                return Ok(entities);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des enseignants.");
            }
        }

        // GET: api/Enseignant/5
        [HttpGet("{id}", Name = "GetEnseignant")]
        public async Task<ActionResult<Enseignant>> GetEnseignantAsync(int id)
        {
            try
            {
                var enseignant = await _context.Enseignants.FindAsync(id);

                if (enseignant == null)
                {
                    return NotFound("Aucun enseignant trouvé avec cet ID.");
                }

                return Ok(enseignant);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de l'enseignant.");
            }
        }

        // GET: api/admin/Enseignant/admin/5
        [HttpGet("admin/{id}", Name = "AdminGetEnseignant")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Enseignant>> AdminGetEnseignantAsync(int id)
        {
            try
            {
                // Accède aux rôles de l'enseignant spécifique
                var userRoles = await (from e in _context.Enseignants
                                       join u in _context.Users on e.utilisateur.Id equals u.Id
                                       join ur in _context.UserRoles on u.Id equals ur.UserId
                                       join r in _context.Roles on ur.RoleId equals r.Id
                                       where e.Id == id
                                       select new { UserId = u.Id, RoleName = r.Name })
                    .ToListAsync();

                // Crée un dictionnaire des rôles de l'utilisateur
                var userRolesDict = userRoles
                    .GroupBy(ur => ur.UserId)
                    .ToDictionary(g => g.Key, g => g.Select(ur => ur.RoleName).ToList());

                // Accède à l'enseignant spécifique
                var enseignant = await _context.Enseignants
                    .Include(e => e.utilisateur)
                    .Include(e => e.GroupeCours)
                        .ThenInclude(g => g.Activities)
                    .Include(e => e.GroupeCours)
                        .ThenInclude(g => g.Etudiants)
                    .FirstOrDefaultAsync(e => e.Id == id);

                // Retourne 404 si l'enseignant n'existe pas
                if (enseignant == null)
                {
                    return NotFound();
                }

                // Map l'enseignant et ses rôles en dto
                var enseignantDto = _mapper.Map<EnseignantDto>(enseignant);
                if (enseignant.utilisateur != null && userRolesDict.ContainsKey(enseignant.utilisateur.Id))
                {
                    enseignantDto.Utilisateur.Roles = userRolesDict[enseignant.utilisateur.Id];
                }

                return Ok(enseignantDto);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de l'enseignant.");
            }
        }

        // PUT: api/Enseignant/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutEnseignantAsync(int id, Enseignant enseignant)
        {
            if (id != enseignant.Id)
            {
                return BadRequest("L'ID de l'enseignant ne correspond pas.");
            }

            _context.Entry(enseignant).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EnseignantExists(id))
                {
                    return NotFound("Aucun enseignant trouvé avec cet ID.");
                }
                return StatusCode(500, "Une erreur de concurrence s'est produite lors de la mise à jour de l'enseignant.");
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la mise à jour de l'enseignant.");
            }

            return NoContent();
        }

        // POST: api/Enseignants
        [HttpPost]
        public async Task<ActionResult<Enseignant>> PostEnseignantAsync(Enseignant enseignant)
        {
            try
            {
                _context.Enseignants.Add(enseignant);
                await _context.SaveChangesAsync();

                return CreatedAtAction("GetEnseignant", new { id = enseignant.Id }, enseignant);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'ajout de l'enseignant.");
            }
        }

        // DELETE: api/Enseignant/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteEnseignantAsync(int id)
        {
            try
            {
                var enseignant = await _context.Enseignants
                    .Include(e => e.GroupeCours)
                    .Include(e => e.ListeActiviteAuteur)
                    .Include(e => e.Notifications)
                    .Include(e => e.utilisateur)
                    .FirstOrDefaultAsync(e => e.Id == id);

                if (enseignant == null)
                {
                    return NotFound("Aucun enseignant trouvé avec cet ID.");
                }

                // enleve les notifications de l'enseignant
                if (enseignant.Notifications.Count > 0)
                {
                    foreach (Notification notification in enseignant.Notifications)
                    {
                        RappelActivite rappel = await _context.RappelsActivite.FirstOrDefaultAsync(r => r.NotificationId == notification.Id);

                        // si un rappel est associé a la notification on le supprime
                        if (rappel != null)
                        {
                            rappel.UtilisateurId = null;
                            _context.RappelsActivite.Remove(rappel);
                        }

                        _context.Notifications.Remove(notification);
                    }
                }

                IdentityUser utilisateurasupprimer = await _userManager.FindByIdAsync(enseignant.UtilisateurId);

                if (utilisateurasupprimer != null) 
                {
                    _userManager.DeleteAsync(utilisateurasupprimer);
                }
                

                // Enleve les groupes de l'enseignant
                _context.LsGroupeCours.RemoveRange(enseignant.GroupeCours);

                // Enleve les activites de l'enseignant
                _context.Activities.RemoveRange(enseignant.ListeActiviteAuteur);

                _context.Enseignants.Remove(enseignant);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la suppression de l'enseignant.");
            }
        }

        private bool EnseignantExists(int id)
        {
            return _context.Enseignants.Any(e => e.Id == id);
        }

        // GET: api/Enseignant/GroupesEnseignant/5
        [HttpGet("GroupesEnseignant/{id}")]
        public async Task<IActionResult> GetGroupesEnseignantAsync(int id)
        {
            try
            {
                var enseignant = await _context.Enseignants.Include(e => e.GroupeCours).FirstOrDefaultAsync(e => e.Id == id);

                if (enseignant == null)
                {
                    return NotFound("Aucun enseignant trouvé avec cet ID.");
                }

                return Ok(enseignant.GroupeCours);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des groupes de l'enseignant.");
            }
        }

        [HttpGet("isAdmin")]
        public async Task<IActionResult> GetConfirmationAuthentificationAsync()
        {
            try
            {
                var utilisateur = await _userManager.GetUserAsync(User);

                if (utilisateur == null)
                {
                    return StatusCode(403, "Veuillez vous connecter.");
                }

                var isx = await _userManager.IsInRoleAsync(utilisateur, "Admin");

                return Ok(isx);

            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de la récupération des statistiques.", Error = ex.Message });
            }
        }
    }
}
