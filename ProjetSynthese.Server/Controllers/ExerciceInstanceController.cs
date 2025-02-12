using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.Reponse;
using ProjetSynthese.Server.Services;
using System.Globalization;

namespace ProjetSynthese.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ExerciceInstanceController : ControllerBase
    {
        private readonly IExerciceInstanceService _exerciceInstanceService;
        private readonly UserManager<IdentityUser> _userManager;

        public ExerciceInstanceController(UserManager<IdentityUser> userManager, IExerciceInstanceService exerciceInstanceService)
        {
            _exerciceInstanceService = exerciceInstanceService;
            _userManager = userManager;
        }

        /**
         * Crée un génère une exercice
         */
        [HttpGet("exercice/{exerciceId}", Name = "GetOrGenerateExerciceInstance")]
        public async Task<ActionResult<ExerciceInstance>> GetOrGenerateExerciceInstanceAsync(int exerciceId, bool nouvelleInstance)
        {
            try
            {
                var utilisateur = await _userManager.GetUserAsync(User);
                if (utilisateur?.Id == null)
                {
                    return StatusCode(403, "Veuillez vous connecter.");
                }

                var result = await _exerciceInstanceService.GetOrGenerateExerciceInstanceAsync(exerciceId, utilisateur.Id, nouvelleInstance);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de l'exercice instancié.");
            }
        }

        /**
         * Retourne les reponse de l'utilisateur d'une question
         */
        [HttpGet("{exerciceInstanceId}/{questionId}", Name = "GetMostRecentReponsesUtilisateur")]
        public async Task<ActionResult<List<ReponseUtilisateur>>> GetMostRecentReponsesUtilisateur(int exerciceInstanceId, int questionId)
        {
            try
            {
                var result = await _exerciceInstanceService.GetMostRecentReponsesUtilisateur(exerciceInstanceId, questionId);
                return Ok(result);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la récupération de la question instancié.");
            }
        }


        /**
        * Répond à une question
        */
        [HttpPost("repondre/{exerciceInstanceId}/{questionId}", Name = "RepondreQuestion")]
        public async Task<ActionResult<List<ReponseUtilisateur>>> RepondreQuestion(int exerciceInstanceId, int questionId, [FromBody] List<string> reponses)
        {
            try
            {
                var utilisateur = await _userManager.GetUserAsync(User);
                if (utilisateur == null)
                {
                    return Unauthorized("Utilisateur non authentifié.");
                }

                var result = await _exerciceInstanceService.RepondreQuestionAsync(exerciceInstanceId, questionId, reponses, utilisateur.Id);
                return Ok(result);
            }
            catch (Exception)
            {
                return StatusCode(500, "Une erreur est survenue lors de la réponse à la question.");
            }
        }

        
    }
}
