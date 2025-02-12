using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using System.Diagnostics;
using ProjetSynthese.Server.Models.DTOs;
using AutoMapper;
using Microsoft.AspNetCore.Identity;

namespace ProjetSynthese.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EtudiantController : ControllerBase
    {
        private readonly MyDbContext _context;
        private readonly IMapper _mapper;
        private readonly UserManager<IdentityUser> _userManager;

        public EtudiantController(MyDbContext context, IMapper mapper, UserManager<IdentityUser> userManager)
        {
            _mapper = mapper;
            _context = context;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllEtudiantAsync()
        {
            try
            {
                var entities = await _context.Etudiants.ToListAsync();
                return Ok(entities);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des étudiants.");
            }
        }

        /// <summary>
        /// Méthode pour avoir un étudiant selon son ID
        /// </summary>
        /// <param name="id">ID de l'étudiant à avoir</param>
        /// <returns>Le DTO de l'étudiant ou NotFound si pas trouvé</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetEtudiantById(int id)
        {
            // Charger l'étudiant avec les cours et les activités associées
            var etudiant = await _context.Etudiants
                .Include(e => e.Cours) // Inclure les cours
                    .ThenInclude(c => c.Activities) // Inclure les activités des cours
                .FirstOrDefaultAsync(e => e.Id == id);

            if (etudiant == null)
            {
                return NotFound("Étudiant introuvable.");
            }

            // Mapper l'étudiant et ses cours avec les activités associées vers un DTO
            var dto = new EtudiantDTO
            {
                Id = etudiant.Id,
                UtilisateurId = etudiant.UtilisateurId,
                NumeroEtudiant = etudiant.numeroEtudiant,
                Nom = etudiant.Nom,
                Prenom = etudiant.Prenom,
                Cours = etudiant.Cours?.Select(c => new GroupeCoursDto
                {
                    Id = c.Id,
                    Nom = c.Nom,
                    Code = c.Code,
                    Numgroupe = c.Numgroupe,
                    Activities = c.Activities.Select(a => new ActiviteDto
                    {
                        Id = a.Id,
                        Nom = a.Nom,
                        Description = a.Description,
                        DateEcheance = a.DateEcheance,
                        DatePublication = a.DatePublication
                    }).ToList()
                }).ToList()
            };

            return Ok(dto);
        }

        // GET: api/admin/Etudiant/admin/5
        [HttpGet("admin/{id}", Name = "AdminGetEtudiant")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Enseignant>> AdminGetEtudiantAsync(int id)
        {
            try
            {
                // Accède à l'etudiant spécifique
                var etudiant = await _context.Etudiants
                    .Include(e => e.utilisateur)
                    .Include(e => e.Cours)
                        .ThenInclude(g => g.Activities)
                    .Include(e => e.Cours)
                        .ThenInclude(g => g.Etudiants)
                    .FirstOrDefaultAsync(e => e.Id == id);

                // Retourne 404 si l'etudiant n'existe pas
                if (etudiant == null)
                {
                    return NotFound();
                }

                // Map l'enseignant et ses rôles en dto
                var etudiantDto = _mapper.Map<EtudiantDTO>(etudiant);

                return Ok(etudiantDto);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de l'enseignant.");
            }
        }

        // PUT: api/Etudiant/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutEtudiantAsync(int id, Etudiant etudiant)
        {
            if (id != etudiant.Id)
            {
                return BadRequest("L'ID de l'étudiant ne correspond pas.");
            }

            _context.Entry(etudiant).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EtudiantExists(id))
                {
                    return NotFound("Aucun étudiant trouvé avec cet ID.");
                }
                return StatusCode(500, "Une erreur de concurrence s'est produite lors de la mise à jour de l'étudiant.");
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la mise à jour de l'étudiant.");
            }

            return NoContent();
        }

        // POST: api/Etudiants
        [HttpPost]
        public async Task<ActionResult<Etudiant>> PostEtudiantAsync(Etudiant etudiant)
        {
            try
            {
                _context.Etudiants.Add(etudiant);
                await _context.SaveChangesAsync();

                return CreatedAtAction("GetEtudiant", new { id = etudiant.Id }, etudiant);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'ajout de l'étudiant.");
            }
        }

        // DELETE: api/Etudiant/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteEtudiantAsync(int id)
        {
            try
            {
                // Fetch the student along with related entities
                var etudiant = await _context.Etudiants
                    .Include(e => e.RappelsActivite)
                    .Include(e => e.Notifications)
                    .Include(e => e.utilisateur)
                    .FirstOrDefaultAsync(e => e.Id == id);

                if (etudiant == null)
                {
                    return NotFound("Aucun étudiant trouvé avec cet ID.");
                }

                // Process notifications and associated reminders
                foreach (var notification in etudiant.Notifications.ToList())
                {
                    var rappel = await _context.RappelsActivite
                        .FirstOrDefaultAsync(r => r.NotificationId == notification.Id);

                    if (rappel != null)
                    {
                        rappel.UtilisateurId = null;
                        _context.RappelsActivite.Remove(rappel);
                    }

                    _context.Notifications.Remove(notification);
                }

                // Delete associated IdentityUser
                var utilisateurasupprimer = await _userManager.FindByIdAsync(etudiant.UtilisateurId);
                if (utilisateurasupprimer != null)
                {
                    var result = await _userManager.DeleteAsync(utilisateurasupprimer);
                    if (!result.Succeeded)
                    {
                        return StatusCode(500, "Échec lors de la suppression de l'utilisateur associé.");
                    }
                }

                var etudiantapres = await  _context.Etudiants.FirstOrDefaultAsync(e => e.Id == id);
                if (etudiantapres != null)
                {
                    // Remove the student
                    _context.Etudiants.Remove(etudiant);
                }

                // Save changes
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict("L'étudiant a déjà été modifié ou supprimé.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Une erreur est survenue lors de la suppression de l'étudiant: {ex.Message}");
            }
        }



        private bool EtudiantExists(int id)
        {
            return _context.Etudiants.Any(e => e.Id == id);
        }

        // GET: api/Etudiant/Groupesetudiant/5
        [HttpGet("Groupesetudiant/{id}")]
        public async Task<IActionResult> GetGroupesEtudiantAsync(int id)
        {
            try
            {
                var etudiant = await _context.Etudiants.Include(e => e.Cours).FirstOrDefaultAsync(e => e.Id == id);

                if (etudiant == null)
                {
                    return NotFound("Aucun étudiant trouvé avec cet ID.");
                }

                return Ok(etudiant.Cours);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des cours de l'étudiant.");
            }
        }
    }
}
