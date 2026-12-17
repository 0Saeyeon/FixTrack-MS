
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
    public class CategoriesProblemeController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public CategoriesProblemeController(
            FixTrackDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // GET : Consulter toutes les catégories
        // ==========================================
        [HttpGet]
        [Authorize(Roles = "Administrateur,Gestionnaire,Technicien,Locataire")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.CategoriesProbleme
                .AsNoTracking()
                .OrderBy(c => c.NomCategorie)
                .Select(c => new
                {
                    c.IdCategorie,
                    c.NomCategorie,
                    c.Description
                })
                .ToListAsync();

            return Ok(categories);
        }

        // ==========================================
        // GET : Consulter une catégorie par ID
        // ==========================================
        [HttpGet("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire,Technicien,Locataire")]
        public async Task<IActionResult> GetCategorie(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de la catégorie est invalide."
                });
            }

            var categorie = await _context.CategoriesProbleme
                .AsNoTracking()
                .Where(c => c.IdCategorie == id)
                .Select(c => new
                {
                    c.IdCategorie,
                    c.NomCategorie,
                    c.Description
                })
                .FirstOrDefaultAsync();

            if (categorie == null)
            {
                return NotFound(new
                {
                    message = "Catégorie introuvable."
                });
            }

            return Ok(categorie);
        }

        // ==========================================
        // POST : Créer une catégorie
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> CreerCategorie(
            [FromBody] CreationCategorieProblemeDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.NomCategorie))
            {
                return BadRequest(new
                {
                    message = "Le nom de la catégorie est obligatoire."
                });
            }

            var nom = dto.NomCategorie.Trim();

            var existe = await _context.CategoriesProbleme
                .AnyAsync(c => c.NomCategorie == nom);

            if (existe)
            {
                return Conflict(new
                {
                    message = "Cette catégorie existe déjà."
                });
            }

            var categorie = new CategorieProbleme
            {
                NomCategorie = nom,
                Description = string.IsNullOrWhiteSpace(dto.Description)
                    ? null
                    : dto.Description.Trim()
            };

            _context.CategoriesProbleme.Add(categorie);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetCategorie),
                new { id = categorie.IdCategorie },
                new
                {
                    categorie.IdCategorie,
                    categorie.NomCategorie,
                    categorie.Description
                });
        }

        // ==========================================
        // PUT : Modifier une catégorie
        // ==========================================
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> ModifierCategorie(
            int id,
            [FromBody] ModificationCategorieProblemeDto dto)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de la catégorie est invalide."
                });
            }

            if (string.IsNullOrWhiteSpace(dto.NomCategorie))
            {
                return BadRequest(new
                {
                    message = "Le nom de la catégorie est obligatoire."
                });
            }

            var categorie = await _context.CategoriesProbleme
                .FirstOrDefaultAsync(c => c.IdCategorie == id);

            if (categorie == null)
            {
                return NotFound(new
                {
                    message = "Catégorie introuvable."
                });
            }

            var nom = dto.NomCategorie.Trim();

            var doublon = await _context.CategoriesProbleme
                .AnyAsync(c =>
                    c.IdCategorie != id &&
                    c.NomCategorie == nom);

            if (doublon)
            {
                return Conflict(new
                {
                    message = "Une autre catégorie porte déjà ce nom."
                });
            }

            categorie.NomCategorie = nom;
            categorie.Description =
                string.IsNullOrWhiteSpace(dto.Description)
                    ? null
                    : dto.Description.Trim();

            await _context.SaveChangesAsync();

            return Ok(new
            {
                categorie.IdCategorie,
                categorie.NomCategorie,
                categorie.Description
            });
        }

        // ==========================================
        // DELETE : Supprimer une catégorie
        // ==========================================
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Administrateur")]
        public async Task<IActionResult> SupprimerCategorie(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "L'identifiant de la catégorie est invalide."
                });
            }

            var categorie = await _context.CategoriesProbleme
                .FirstOrDefaultAsync(c => c.IdCategorie == id);

            if (categorie == null)
            {
                return NotFound(new
                {
                    message = "Catégorie introuvable."
                });
            }

            var utilisee = await _context.DemandesMaintenance
                .AnyAsync(d => d.IdCategorie == id);

            if (utilisee)
            {
                return Conflict(new
                {
                    message = "Impossible de supprimer cette catégorie : des demandes de maintenance y sont associées."
                });
            }

            _context.CategoriesProbleme.Remove(categorie);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
