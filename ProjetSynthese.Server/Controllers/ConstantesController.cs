using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;

namespace ProjetSynthese.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ConstantesController : Controller
    {
        private readonly MyDbContext _context;

        public ConstantesController(MyDbContext context)
        {
            _context = context;
        }

        // GET: api/Constantes
        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetConstantes()
        {
            var constantes = await _context.Variables
                                   .Where(v => v.IsConstant)
                                   .Select(v => new
                                   {
                                       v.Id,
                                       Nom = v.Nom ?? "Unknown",
                                       v.Max,
                                       Unite = v.Unite ?? "N/A"
                                   })
                                   .ToListAsync();

            return Ok(constantes);
        }

        // POST: api/Constantes
        [HttpPost]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> AddConstante([FromBody] Variable constante)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            constante.IsConstant = true; //s'assurer que c'est une constante
            constante.Min = constante.Max; //minimum est pareil que max
            _context.Variables.Add(constante);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetConstantes), new { id = constante.Id }, constante);
        }

        // PUT: api/Constantes/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> UpdateConstante(int id, [FromBody] Variable constante)
        {
            // Étape 1 : Vérifiez si l'ID de l'URL correspond à celui du corps de la requête
            if (id != constante.Id)
            {
                return BadRequest("L'ID ne correspond pas");
            }

            // Étape 2 : Vérifiez la validité du modèle
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Étape 3 : Récupérez l'entité existante depuis la base de données avec les propriétés sélectionnées
            var existingConstante = await _context.Variables
                                                  .AsNoTracking()
                                                  .Select(v => new
                                                  {
                                                      v.Id,
                                                      Nom = v.Nom ?? "Inconnu",
                                                      v.Max,
                                                      v.IsConstant,
                                                      Unite = v.Unite ?? "N/A"
                                                  })
                                                  .FirstOrDefaultAsync(v => v.Id == id);

            if (existingConstante == null || !existingConstante.IsConstant)
            {
                return NotFound("Constante non trouvée");
            }

            // Étape 4 : Procédez à la mise à jour des propriétés de l'entité existante
            try
            {
                // Créez une nouvelle instance et définissez uniquement les propriétés requises
                var entityToUpdate = new Variable
                {
                    Id = id,
                    IsConstant = true, // Assurez-vous que cela reste vrai
                    Nom = constante.Nom,
                    Min = constante.Max, //max encore car c'est une constante
                    Max = constante.Max,
                    Unite = constante.Unite
                };

                // Attachez l'entité et marquez-la comme modifiée
                _context.Variables.Attach(entityToUpdate);
                _context.Entry(entityToUpdate).State = EntityState.Modified;

                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (DbUpdateException dbEx)
            {
                Console.WriteLine($"Erreur de mise à jour de la base de données : {dbEx.InnerException?.Message ?? dbEx.Message}");
                return StatusCode(500, $"Erreur interne du serveur due à une violation de contrainte de la base de données : {dbEx.InnerException?.Message ?? dbEx.Message}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur survenue lors de la mise à jour de la constante : {ex.Message}");
                return StatusCode(500, $"Erreur interne du serveur survenue lors de la mise à jour de la constante : {ex.Message}");
            }
        }

        // DELETE: api/Constantes/{id}
        /// <summary>
        /// on veux supprimer une constante la methode est unpeu compliquer pour rien mais bon
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> DeleteConstante(int id)
        {
            try
            {
                // Step 1: Query the entity from the database
                var constante = await _context.Variables
                                              .AsNoTracking() 
                                              .Select(v => new
                                              {
                                                  v.Id,
                                                  Nom = v.Nom ?? "Unknown",
                                                  v.Max,
                                                  v.IsConstant,
                                                  Unite = v.Unite ?? "N/A"
                                              })
                                              .FirstOrDefaultAsync(v => v.Id == id);

                // Step 2: Check if the entity exists and if IsConstant is true
                if (constante == null)
                {
                    return NotFound("Constante not found");
                }

                if (!constante.IsConstant)
                {
                    return BadRequest("N'est pas une constante");
                }

                // Step 3: Proceed with the deletion using a simple object with the id
                var entityToDelete = new Variable { Id = id };
                _context.Variables.Attach(entityToDelete);
                _context.Variables.Remove(entityToDelete);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException dbEx)
            {
                Console.WriteLine($"Database update error: {dbEx.InnerException?.Message ?? dbEx.Message}");
                return StatusCode(500, $"Internal server error due to database constraint violation: {dbEx.InnerException?.Message ?? dbEx.Message}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error occurred while deleting constante: {ex.Message}");
                return StatusCode(500, $"Internal server error occurred while deleting constante: {ex.Message}");
            }
        }

    }
}