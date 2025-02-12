using AutoMapper;
using Azure.Core;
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
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly MyDbContext _context;
        private readonly IMapper _mapper;
        private readonly UserManager<IdentityUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;

        public AdminController(MyDbContext context, IMapper mapper, UserManager<IdentityUser> userManager, RoleManager<IdentityRole> roleManager)
        {
            _context = context;
            _mapper = mapper;
            _userManager = userManager;
            _roleManager = roleManager;
        }

        // GET: api/Enseignant
        [HttpGet("Enseignants")]
        public async Task<IActionResult> GetAllEnseignantDtoAsync()
        {
            try
            {
                // Accède au roles des enseignants
                var userRoles = await (from e in _context.Enseignants
                                       join u in _context.Users on e.utilisateur.Id equals u.Id
                                       join ur in _context.UserRoles on u.Id equals ur.UserId
                                       join r in _context.Roles on ur.RoleId equals r.Id
                                       select new { UserId = u.Id, RoleName = r.Name })
                    .ToListAsync();

                // Groupe les roles par id d'utilisateur
                var userRolesDict = userRoles
                    .GroupBy(ur => ur.UserId)
                    .ToDictionary(g => g.Key, g => g.Select(ur => ur.RoleName).ToList());

                // Accède au enseignants
                var enseignants = await _context.Enseignants
                    .Include(e => e.utilisateur)
                    .ToListAsync();

                // Map les enseignant et roles en dto
                var enseignantsDto = enseignants.Select(enseignant =>
                {
                    var dto = _mapper.Map<EnseignantDto>(enseignant);
                    if (enseignant.utilisateur != null && userRolesDict.ContainsKey(enseignant.utilisateur.Id))
                    {
                        dto.Utilisateur.Roles = userRolesDict[enseignant.utilisateur.Id];
                    }
                    return dto;
                }).ToList();

                return Ok(enseignantsDto);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération des enseignants.");
            }
        }

        [HttpPost("UpdateRole")]
        public async Task<IActionResult> UpdateRoleAdministrateurEnseignant([FromBody] UpdateAdminRoleDto dto)
        {
            try
            {
                //Accède à l'utilisateur
                var user = await _userManager.FindByIdAsync(dto.UtilisateurId);
                if (user == null)
                {
                    return NotFound("Utilisateur pas trouvé.");
                }

                // Vérifie si l'utilisateur est déjà admin
                var currentRoles = await _userManager.GetRolesAsync(user);
                bool isCurrentlyAdmin = currentRoles.Contains("Admin");

                if (dto.IsAdmin == isCurrentlyAdmin)
                {
                    // Si l'utilisateur est déjà dans l'état désiré retourne ok
                    return NoContent();
                }

                // Ajoute ou enleve admin
                if (dto.IsAdmin)
                {
                    // S'assure que le role Admin existe sinon le crée
                    var roleExists = await _roleManager.RoleExistsAsync("Admin");
                    if (!roleExists)
                    {
                        await _roleManager.CreateAsync(new IdentityRole("Admin"));
                    }

                    // Ajoute le role admin
                    var addRoleResult = await _userManager.AddToRoleAsync(user, "Admin");
                    if (!addRoleResult.Succeeded)
                    {
                        return BadRequest("Erreur durant l'assignation du rôle.");
                    }
                }
                else
                {
                    // Enleve le rôle admin
                    var removeRoleResult = await _userManager.RemoveFromRoleAsync(user, "Admin");
                    if (!removeRoleResult.Succeeded)
                    {
                        return BadRequest("Failed to remove role.");
                    }
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest("Erreur durant le changement des permissions");
            }
        }

        [HttpGet("statistics")]
        public async Task<IActionResult> GetStatisticsAdminAsync()
        {
            try
            {
                // Calcul des statistiques pour les groupes de cours
                var totalGroupes = await _context.LsGroupeCours.CountAsync();
                var groupesActifs = await _context.LsGroupeCours.CountAsync(g => !g.Archiver);
                var groupesArchives = await _context.LsGroupeCours.CountAsync(g => g.Archiver);

                // Calcul des statistiques pour les enseignants
                var totalEnseignants = await _context.Enseignants.CountAsync();

                // Calcul des statistiques pour les étudiants
                var totalEtudiants = await _context.Etudiants.CountAsync();

                // Calcul des statistiques pour les étudiants
                var utilisateursEnseignant = _context.Enseignants.Include(e => e.utilisateur);
                int totalAdministrateurs = 0;
                foreach(var enseignant in utilisateursEnseignant)
                {
                    if (await _userManager.IsInRoleAsync(enseignant.utilisateur, "Admin"))
                    {
                        totalAdministrateurs++;
                    }
                    
                }

                // Construire la réponse
                var stats = new
                {
                    GroupesCours = new
                    {
                        Total = totalGroupes,
                        Actifs = groupesActifs,
                        Archives = groupesArchives
                    },
                    Enseignants = new
                    {
                        Total = totalEnseignants
                    },
                    Etudiants = new
                    {
                        Total = totalEtudiants
                    },
                    Administrateurs = new
                    {
                        Total = totalAdministrateurs
                    }
                };

                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "Une erreur est survenue lors de la récupération des statistiques.", Error = ex.Message });
            }
        }

    }
}