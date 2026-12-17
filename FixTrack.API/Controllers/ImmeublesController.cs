
using FixTrack.API.Data;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ImmeublesController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public ImmeublesController(FixTrackDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // GET : Consulter tous les immeubles
        // ==========================================
        [HttpGet]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> GetImmeubles()
        {
            var immeubles = await _context.Immeubles
                .AsNoTracking()
                .OrderBy(i => i.IdImmeuble)
                .Select(i => new
                {
                    i.IdImmeuble,
                    i.Adresse,
                    i.Ville
                })
                .ToListAsync();

            return Ok(immeubles);
        }

        // ==========================================
        // POST : Créer un immeuble
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> CreerImmeuble(
            [FromBody] CreationImmeubleDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Adresse) ||
                string.IsNullOrWhiteSpace(dto.Ville))
            {
                return BadRequest(new
                {
                    message = "L'adresse et la ville sont obligatoires."
                });
            }

            var immeuble = new Immeuble
            {
                Adresse = dto.Adresse.Trim(),
                Ville = dto.Ville.Trim()
            };

            _context.Immeubles.Add(immeuble);
            await _context.SaveChangesAsync();

            return Created(
                $"/api/Immeubles/{immeuble.IdImmeuble}",
                new
                {
                    immeuble.IdImmeuble,
                    immeuble.Adresse,
                    immeuble.Ville
                });
        }

        // ==========================================
        // GET : Consulter un immeuble par ID
        // ==========================================
        [HttpGet("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> GetImmeuble(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de l'immeuble est invalide."
                });
            }

            var immeuble = await _context.Immeubles
                .AsNoTracking()
                .Where(i => i.IdImmeuble == id)
                .Select(i => new
                {
                    i.IdImmeuble,
                    i.Adresse,
                    i.Ville
                })
                .FirstOrDefaultAsync();

            if (immeuble == null)
            {
                return NotFound(new
                {
                    message = "Immeuble introuvable."
                });
            }

            return Ok(immeuble);
        }

        // ==========================================
        // PUT : Modifier un immeuble
        // ==========================================
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> ModifierImmeuble(
            int id,
            [FromBody] ModificationImmeubleDto dto)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de l'immeuble est invalide."
                });
            }

            if (string.IsNullOrWhiteSpace(dto.Adresse) ||
                string.IsNullOrWhiteSpace(dto.Ville))
            {
                return BadRequest(new
                {
                    message = "L'adresse et la ville sont obligatoires."
                });
            }

            var immeuble = await _context.Immeubles
                .FirstOrDefaultAsync(i => i.IdImmeuble == id);

            if (immeuble == null)
            {
                return NotFound(new
                {
                    message = "Immeuble introuvable."
                });
            }

            immeuble.Adresse = dto.Adresse.Trim();
            immeuble.Ville = dto.Ville.Trim();

            await _context.SaveChangesAsync();

            return Ok(new
            {
                immeuble.IdImmeuble,
                immeuble.Adresse,
                immeuble.Ville
            });
        }

        // ==========================================
        // DELETE : Supprimer un immeuble
        // Administrateur et Gestionnaire autorisés
        // ==========================================
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> SupprimerImmeuble(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de l'immeuble est invalide."
                });
            }

            var immeuble = await _context.Immeubles
                .FirstOrDefaultAsync(i => i.IdImmeuble == id);

            if (immeuble == null)
            {
                return NotFound(new
                {
                    message = "Immeuble introuvable."
                });
            }

            var contientLogements = await _context.Logements
                .AnyAsync(l => l.IdImmeuble == id);

            if (contientLogements)
            {
                return Conflict(new
                {
                    message = "Impossible de supprimer cet immeuble : des logements y sont associés."
                });
            }

            _context.Immeubles.Remove(immeuble);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
