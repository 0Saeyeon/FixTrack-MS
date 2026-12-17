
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
    public class LogementsController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public LogementsController(FixTrackDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // GET : Consulter tous les logements
        // ==========================================
        [HttpGet]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> GetLogements()
        {
            var logements = await _context.Logements
                .AsNoTracking()
                .OrderBy(l => l.IdLogement)
                .Select(l => new
                {
                    l.IdLogement,
                    l.Numero,
                    l.IdImmeuble,
                    AdresseImmeuble = l.Immeuble.Adresse,
                    VilleImmeuble = l.Immeuble.Ville,
                    l.IdLocataire,
                    NomLocataire = l.Locataire != null
                        ? l.Locataire.Nom
                        : null,
                    PrenomLocataire = l.Locataire != null
                        ? l.Locataire.Prenom
                        : null
                })
                .ToListAsync();

            return Ok(logements);
        }

        // ==========================================
        // GET : Consulter un logement par ID
        // ==========================================
        [HttpGet("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> GetLogement(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de logement invalide."
                });
            }

            var logement = await _context.Logements
                .AsNoTracking()
                .Where(l => l.IdLogement == id)
                .Select(l => new
                {
                    l.IdLogement,
                    l.Numero,
                    l.IdImmeuble,
                    AdresseImmeuble = l.Immeuble.Adresse,
                    VilleImmeuble = l.Immeuble.Ville,
                    l.IdLocataire,
                    NomLocataire = l.Locataire != null
                        ? l.Locataire.Nom
                        : null,
                    PrenomLocataire = l.Locataire != null
                        ? l.Locataire.Prenom
                        : null
                })
                .FirstOrDefaultAsync();

            if (logement == null)
            {
                return NotFound(new
                {
                    message = "Logement introuvable."
                });
            }

            return Ok(logement);
        }

        // ==========================================
        // POST : Créer un logement
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> CreerLogement(
            [FromBody] CreationLogementDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Numero))
            {
                return BadRequest(new
                {
                    message = "Le numéro du logement est obligatoire."
                });
            }

            var numero = dto.Numero.Trim();

            var immeubleExiste = await _context.Immeubles
                .AnyAsync(i => i.IdImmeuble == dto.IdImmeuble);

            if (!immeubleExiste)
            {
                return BadRequest(new
                {
                    message = "L'immeuble sélectionné est invalide."
                });
            }

            var doublon = await _context.Logements
                .AnyAsync(l =>
                    l.IdImmeuble == dto.IdImmeuble &&
                    l.Numero == numero);

            if (doublon)
            {
                return Conflict(new
                {
                    message = "Ce numéro de logement existe déjà dans cet immeuble."
                });
            }

            if (dto.IdLocataire.HasValue)
            {
                var locataireValide = await _context.Utilisateurs
                    .AnyAsync(u =>
                        u.IdUtilisateur == dto.IdLocataire.Value &&
                        u.Role.NomRole == "Locataire");

                if (!locataireValide)
                {
                    return BadRequest(new
                    {
                        message = "Le locataire sélectionné est invalide."
                    });
                }
            }

            var logement = new Logement
            {
                Numero = numero,
                IdImmeuble = dto.IdImmeuble,
                IdLocataire = dto.IdLocataire
            };

            _context.Logements.Add(logement);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetLogement),
                new { id = logement.IdLogement },
                new
                {
                    logement.IdLogement,
                    logement.Numero,
                    logement.IdImmeuble,
                    logement.IdLocataire
                });
        }

        // ==========================================
        // PUT : Modifier un logement
        // ==========================================
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> ModifierLogement(
            int id,
            [FromBody] ModificationLogementDto dto)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de logement invalide."
                });
            }

            if (string.IsNullOrWhiteSpace(dto.Numero))
            {
                return BadRequest(new
                {
                    message = "Le numéro du logement est obligatoire."
                });
            }

            var logement = await _context.Logements
                .FirstOrDefaultAsync(l => l.IdLogement == id);

            if (logement == null)
            {
                return NotFound(new
                {
                    message = "Logement introuvable."
                });
            }

            var numero = dto.Numero.Trim();

            var immeubleExiste = await _context.Immeubles
                .AnyAsync(i => i.IdImmeuble == dto.IdImmeuble);

            if (!immeubleExiste)
            {
                return BadRequest(new
                {
                    message = "L'immeuble sélectionné est invalide."
                });
            }

            var doublon = await _context.Logements
                .AnyAsync(l =>
                    l.IdLogement != id &&
                    l.IdImmeuble == dto.IdImmeuble &&
                    l.Numero == numero);

            if (doublon)
            {
                return Conflict(new
                {
                    message = "Ce numéro de logement existe déjà dans cet immeuble."
                });
            }

            if (dto.IdLocataire.HasValue)
            {
                var locataireValide = await _context.Utilisateurs
                    .AnyAsync(u =>
                        u.IdUtilisateur == dto.IdLocataire.Value &&
                        u.Role.NomRole == "Locataire");

                if (!locataireValide)
                {
                    return BadRequest(new
                    {
                        message = "Le locataire sélectionné est invalide."
                    });
                }
            }

            logement.Numero = numero;
            logement.IdImmeuble = dto.IdImmeuble;
            logement.IdLocataire = dto.IdLocataire;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                logement.IdLogement,
                logement.Numero,
                logement.IdImmeuble,
                logement.IdLocataire
            });
        }

        // ==========================================
        // DELETE : Supprimer un logement
        // Administrateur et Gestionnaire autorisés
        // ==========================================
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> SupprimerLogement(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de logement invalide."
                });
            }

            var logement = await _context.Logements
                .FirstOrDefaultAsync(l => l.IdLogement == id);

            if (logement == null)
            {
                return NotFound(new
                {
                    message = "Logement introuvable."
                });
            }

            // Empêcher la suppression d'un logement occupé.
            if (logement.IdLocataire.HasValue)
            {
                return Conflict(new
                {
                    message = "Impossible de supprimer ce logement : un locataire y est associé."
                });
            }

            // Le modèle DemandeMaintenance ne possède
            // actuellement aucune relation directe avec Logement.
            // La protection de l'historique des demandes
            // nécessitera une évolution du modèle de données.

            _context.Logements.Remove(logement);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
