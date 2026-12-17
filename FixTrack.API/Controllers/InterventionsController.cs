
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
    public class InterventionsController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public InterventionsController(FixTrackDbContext context)
        {
            _context = context;
        }


        // GET : api/Interventions
        // Consultation de toutes les interventions.
        [HttpGet]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<ActionResult<List<InterventionConsultationDto>>>
            ObtenirToutesLesInterventions()
        {
            var interventions = await _context.Interventions
                .AsNoTracking()
                .OrderByDescending(i => i.DateAssignation)
                .Select(i => new InterventionConsultationDto
                {
                    IdIntervention = i.IdIntervention,
                    IdDemande = i.IdDemande,
                    IdTechnicien = i.IdTechnicien,
                    DateAssignation = i.DateAssignation,
                    DateDebut = i.DateDebut,
                    DateFin = i.DateFin,
                    Priorite = i.Demande.Priorite,
                    Statut = i.Statut
                })
                .ToListAsync();

            return Ok(interventions);
        }


        // POST : api/Interventions/demandes/1/assignation
        [HttpPost("demandes/{idDemande:int}/assignation")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> AssignerTechnicien(
            int idDemande,
            [FromBody] AssignationInterventionDto dto)
        {
            if (idDemande <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de demande invalide."
                });
            }

            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d => d.IdDemande == idDemande);

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            if (demande.Statut != "Ouvert")
            {
                return Conflict(new
                {
                    message = "Seule une demande ouverte peut être assignée."
                });
            }

            if (!dto.IdTechnicien.HasValue ||
                dto.IdTechnicien.Value <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de technicien invalide."
                });
            }

            var technicienExiste = await _context.Utilisateurs
                .AnyAsync(u =>
                    u.IdUtilisateur == dto.IdTechnicien.Value &&
                    u.Role.NomRole == "Technicien");

            if (!technicienExiste)
            {
                return BadRequest(new
                {
                    message = "Technicien invalide ou introuvable."
                });
            }

            var dejaAssignee = await _context.Interventions
                .AnyAsync(i => i.IdDemande == idDemande);

            if (dejaAssignee)
            {
                return Conflict(new
                {
                    message = "Une intervention existe déjà pour cette demande."
                });
            }

            var intervention = new Intervention
            {
                IdDemande = idDemande,
                IdTechnicien = dto.IdTechnicien.Value,
                DateAssignation = DateTime.UtcNow,
                Statut = "Assignee"
            };

            // Synchroniser les deux entités avant une seule sauvegarde.
            demande.Statut = "En cours";
            _context.Interventions.Add(intervention);

            await _context.SaveChangesAsync();

            return StatusCode(201, new
            {
                message = "Technicien assigné avec succès.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateAssignation,
                StatutIntervention = intervention.Statut,
                StatutDemande = demande.Statut
            });
        }

        // GET : api/Interventions/1
        [HttpGet("{idIntervention:int}")]
        [Authorize(Roles = "Gestionnaire,Administrateur,Technicien")]
        public async Task<ActionResult<InterventionConsultationDto>>
            ObtenirIntervention(int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var intervention = await _context.Interventions
                .AsNoTracking()
                .Where(i => i.IdIntervention == idIntervention)
                .Select(i => new InterventionConsultationDto
                {
                    IdIntervention = i.IdIntervention,
                    IdDemande = i.IdDemande,
                    IdTechnicien = i.IdTechnicien,
                    DateAssignation = i.DateAssignation,
                    DateDebut = i.DateDebut,
                    DateFin = i.DateFin,
                    Priorite = i.Demande.Priorite,
                    Statut = i.Statut
                })
                .FirstOrDefaultAsync();

            if (intervention == null)
            {
                return NotFound(new
                {
                    message = "Intervention introuvable."
                });
            }

            if (User.IsInRole("Technicien"))
            {
                var claim = User.FindFirst("sub")?.Value;

                if (!int.TryParse(claim, out int idUtilisateur))
                {
                    return Forbid();
                }

                if (intervention.IdTechnicien != idUtilisateur)
                {
                    return Forbid();
                }
            }

            return Ok(intervention);
        }

        // GET : api/Interventions/mes-interventions
        [HttpGet("mes-interventions")]
        [Authorize(Roles = "Technicien")]
        public async Task<ActionResult<List<InterventionConsultationDto>>>
            ObtenirMesInterventions()
        {
            var claim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(claim, out int idTechnicien))
            {
                return Forbid();
            }

            var interventions = await _context.Interventions
                .AsNoTracking()
                .Where(i => i.IdTechnicien == idTechnicien)
                .OrderByDescending(i => i.DateAssignation)
                .Select(i => new InterventionConsultationDto
                {
                    IdIntervention = i.IdIntervention,
                    IdDemande = i.IdDemande,
                    IdTechnicien = i.IdTechnicien,
                    DateAssignation = i.DateAssignation,
                    DateDebut = i.DateDebut,
                    DateFin = i.DateFin,
                    Priorite = i.Demande.Priorite,
                    Statut = i.Statut
                })
                .ToListAsync();

            return Ok(interventions);
        }

        // PATCH : api/Interventions/1/demarrer
        [HttpPatch("{idIntervention:int}/demarrer")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> DemarrerIntervention(
            int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var claim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(claim, out int idTechnicien))
            {
                return Forbid();
            }

            var intervention = await _context.Interventions
                .FirstOrDefaultAsync(i =>
                    i.IdIntervention == idIntervention);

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

            if (intervention.Statut != "Assignee")
            {
                return Conflict(new
                {
                    message = "Cette intervention ne peut pas être démarrée."
                });
            }

            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d =>
                    d.IdDemande == intervention.IdDemande);

            if (demande == null)
            {
                return Conflict(new
                {
                    message = "La demande associée est introuvable."
                });
            }

            if (demande.Statut != "En cours")
            {
                return Conflict(new
                {
                    message = "Le statut de la demande est incohérent avec l'assignation."
                });
            }

            intervention.DateDebut = DateTime.UtcNow;
            intervention.Statut = "EnCours";

            // La demande reste « En cours » pendant les travaux.
            demande.Statut = "En cours";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Intervention démarrée avec succès.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateDebut,
                StatutIntervention = intervention.Statut,
                StatutDemande = demande.Statut
            });
        }

        // PATCH : api/Interventions/1/terminer
        [HttpPatch("{idIntervention:int}/terminer")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> TerminerIntervention(
            int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var claim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(claim, out int idTechnicien))
            {
                return Forbid();
            }

            var intervention = await _context.Interventions
                .FirstOrDefaultAsync(i =>
                    i.IdIntervention == idIntervention);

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

            if (intervention.Statut != "EnCours")
            {
                return Conflict(new
                {
                    message = "Seule une intervention en cours peut être terminée."
                });
            }

            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d =>
                    d.IdDemande == intervention.IdDemande);

            if (demande == null)
            {
                return Conflict(new
                {
                    message = "La demande associée est introuvable."
                });
            }

            if (demande.Statut != "En cours")
            {
                return Conflict(new
                {
                    message = "Le statut de la demande est incohérent avec l'intervention."
                });
            }

            intervention.DateFin = DateTime.UtcNow;
            intervention.Statut = "Terminee";

            // Une intervention terminée résout la demande.
            demande.Statut = "Résolu";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Intervention terminée et demande résolue.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateDebut,
                intervention.DateFin,
                StatutIntervention = intervention.Statut,
                StatutDemande = demande.Statut
            });
        }
    }
}
