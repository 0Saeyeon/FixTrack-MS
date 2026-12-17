
using FixTrack.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using Microsoft.EntityFrameworkCore;


namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RapportsInterventionController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public RapportsInterventionController(
            FixTrackDbContext context)
        {
            _context = context;
        }


        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]

        [HttpPost("interventions/{idIntervention:int}")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> CreerRapport(
            int idIntervention,
            [FromBody] CreationRapportInterventionDto dto)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            if (string.IsNullOrWhiteSpace(dto.DescriptionTravaux)
                || dto.DescriptionTravaux.Trim().Length < 10)
            {
                return BadRequest(new
                {
                    message = "La description doit contenir au moins 10 caractères après suppression des espaces en début et en fin."
                });
            }

            var idUtilisateurClaim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
            {
                return Forbid();
            }

            var intervention = await _context.Interventions
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.IdIntervention == idIntervention);

            if (intervention == null)
            {
                return NotFound(new
                {
                    message = "Intervention introuvable."
                });
            }

            if (intervention.IdTechnicien != idTechnicien)
            {
                return Forbid();
            }

            if (intervention.Statut != "Terminee")
            {
                return Conflict(new
                {
                    message = "L'intervention doit être terminée avant la création du rapport."
                });
            }

            var rapportExiste = await _context.RapportsIntervention
                .AnyAsync(r => r.IdIntervention == idIntervention);

            if (rapportExiste)
            {
                return Conflict(new
                {
                    message = "Un rapport existe déjà pour cette intervention."
                });
            }

         

            var rapport = new RapportIntervention
            {
                IdIntervention = idIntervention,
                DescriptionTravaux = dto.DescriptionTravaux.Trim(),
                Commentaires = dto.Commentaires?.Trim(),
                DateRapport = DateTime.UtcNow
            };

            _context.RapportsIntervention.Add(rapport);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx
                      && (sqlEx.Number == 2601 || sqlEx.Number == 2627))
            {
                return Conflict(new
                {
                    message = "Un rapport existe déjà pour cette intervention."
                });
            }

            return StatusCode(201, new
            {
                message = "Rapport d'intervention créé avec succès.",
                rapport.IdRapport,
                rapport.IdIntervention,
                rapport.DescriptionTravaux,
                rapport.Commentaires,
                rapport.DateRapport
            });
        }


        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]

        [HttpGet("{idRapport:int}")]
        [Authorize(Roles = "Gestionnaire,Administrateur,Technicien")]
        public async Task<IActionResult> ObtenirRapport(int idRapport)
        {
            if (idRapport <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de rapport invalide."
                });
            }

            var rapport = await _context.RapportsIntervention
                .AsNoTracking()
                .Where(r => r.IdRapport == idRapport)
                .Select(r => new
                {
                    r.IdRapport,
                    r.IdIntervention,
                    r.DescriptionTravaux,
                    r.Commentaires,
                    r.DateRapport,
                    IdTechnicien = r.Intervention.IdTechnicien
                })
                .FirstOrDefaultAsync();

            if (rapport == null)
            {
                return NotFound(new
                {
                    message = "Rapport d'intervention introuvable."
                });
            }

            if (User.IsInRole("Technicien"))
            {
                var idUtilisateurClaim = User.FindFirst("sub")?.Value;

                if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
                {
                    return Forbid();
                }

                if (rapport.IdTechnicien != idTechnicien)
                {
                    return Forbid();
                }
            }

            return Ok(new
            {
                rapport.IdRapport,
                rapport.IdIntervention,
                rapport.DescriptionTravaux,
                rapport.Commentaires,
                rapport.DateRapport
            });
        }

        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]

        [HttpGet("interventions/{idIntervention:int}")]
        [Authorize(Roles = "Gestionnaire,Administrateur,Technicien")]
        public async Task<IActionResult> ObtenirRapportParIntervention(
            int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var rapport = await _context.RapportsIntervention
                .AsNoTracking()
                .Where(r => r.IdIntervention == idIntervention)
                .Select(r => new
                {
                    r.IdRapport,
                    r.IdIntervention,
                    r.DescriptionTravaux,
                    r.Commentaires,
                    r.DateRapport,
                    IdTechnicien = r.Intervention.IdTechnicien
                })
                .FirstOrDefaultAsync();

            if (rapport == null)
            {
                return NotFound(new
                {
                    message = "Aucun rapport trouvé pour cette intervention."
                });
            }

            if (User.IsInRole("Technicien"))
            {
                var idUtilisateurClaim = User.FindFirst("sub")?.Value;

                if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
                {
                    return Forbid();
                }

                if (rapport.IdTechnicien != idTechnicien)
                {
                    return Forbid();
                }
            }

            return Ok(new
            {
                rapport.IdRapport,
                rapport.IdIntervention,
                rapport.DescriptionTravaux,
                rapport.Commentaires,
                rapport.DateRapport
            });
        }

        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]

        [HttpPut("{idRapport:int}")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> ModifierRapport(
            int idRapport,
            [FromBody] ModificationRapportInterventionDto dto)
        {
            if (idRapport <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de rapport invalide."
                });
            }

            var idUtilisateurClaim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
            {
                return Forbid();
            }

            var rapport = await _context.RapportsIntervention
                .Include(r => r.Intervention)
                .FirstOrDefaultAsync(r => r.IdRapport == idRapport);

            if (rapport == null)
            {
                return NotFound(new
                {
                    message = "Rapport d'intervention introuvable."
                });
            }

            if (rapport.Intervention.IdTechnicien != idTechnicien)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(dto.DescriptionTravaux)
                || dto.DescriptionTravaux.Trim().Length < 10)
            {
                return BadRequest(new
                {
                    message = "La description doit contenir au moins 10 caractères."
                });
            }

            rapport.DescriptionTravaux = dto.DescriptionTravaux.Trim();
            rapport.Commentaires = dto.Commentaires?.Trim();

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Rapport d'intervention modifié avec succès.",
                rapport.IdRapport,
                rapport.IdIntervention,
                rapport.DescriptionTravaux,
                rapport.Commentaires,
                rapport.DateRapport
            });
        }


        // ==========================================
        // GET : api/RapportsIntervention
        // Liste de tous les rapports
        // Gestionnaire et Administrateur
        // ==========================================
        [HttpGet]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<IActionResult> ObtenirTousLesRapports()
        {
            var rapports = await _context.RapportsIntervention
                .AsNoTracking()
                .OrderByDescending(r => r.DateRapport)
                .Select(r => new
                {
                    r.IdRapport,
                    r.IdIntervention,
                    r.DescriptionTravaux,
                    r.Commentaires,
                    r.DateRapport,
                    IdDemande = r.Intervention.IdDemande,
                    IdTechnicien = r.Intervention.IdTechnicien,
                    NomTechnicien = r.Intervention.Technicien.Nom,
                    PrenomTechnicien = r.Intervention.Technicien.Prenom
                })
                .ToListAsync();

            return Ok(rapports);
        }


    }
}
