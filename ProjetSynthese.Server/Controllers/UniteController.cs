using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;

namespace ProjetSynthese.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UniteController : Controller
    {
        private readonly MyDbContext _context;

        public UniteController(MyDbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }


        // GET: api/Unites
        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetUnites()
        {
            var unites = await _context.Unites
                                    .Select(v => new
                                    {
                                        v.Id,
                                        v.Nom 
                                    })
                                    .ToListAsync();
            return Ok(unites);
        }

        // POST: api/Unites
        [HttpPost]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> AddUnite([FromBody] Unite unite)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.Unites.Add(unite);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUnites), new { id = unite.Id }, unite);
        }

        // PUT: api/Unites/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> UpdateUnite(int id, [FromBody] Unite unite)
        {
            if (id != unite.Id)
            {
                return BadRequest("ID mismatch");
            }

            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var existingUnite = await _context.Unites.FindAsync(id);
            if (existingUnite == null)
            {
                return NotFound("Unite not found");
            }

            existingUnite.Nom = unite.Nom;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/Unites/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Enseignant, Admin")]
        public async Task<IActionResult> DeleteUnite(int id)
        {
            var unite = await _context.Unites.FindAsync(id);
            if (unite == null)
            {
                return NotFound("Unite not found");
            }

            _context.Unites.Remove(unite);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
