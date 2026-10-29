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
    public class InterventionsController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public InterventionsController(
            FixTrackDbContext context)
        {
            _context = context;
        }

        [HttpPost("demandes/{idDemande:int}/assignation")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> AssignerTechnicien(
            int idDemande,
            [FromBody] AssignationInterventionDto dto)
        {
            // Vérifier l'existence de la demande
            var demandeExiste = await _context.DemandesMaintenance
                .AnyAsync(d => d.IdDemande == idDemande);

            if (!demandeExiste)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            // Vérifier que l'utilisateur est un technicien
            var technicienExiste = await _context.Utilisateurs
                .AnyAsync(u =>
                    u.IdUtilisateur == dto.IdTechnicien &&
                    u.Role.NomRole == "Technicien");

            if (!technicienExiste)
            {
                return BadRequest(new
                {
                    message = "Technicien invalide ou introuvable."
                });
            }

            // Empêcher une deuxième assignation
            var dejaAssignee = await _context.Interventions
                .AnyAsync(i => i.IdDemande == idDemande);

            if (dejaAssignee)
            {
                return Conflict(new
                {
                    message = "Une intervention existe déjà pour cette demande."
                });
            }

            // Créer l'intervention
            var intervention = new Intervention
            {
                IdDemande = idDemande,
                IdTechnicien = dto.IdTechnicien!.Value,
                DateAssignation = DateTime.UtcNow,
                Statut = "Assignee"
            };

            _context.Interventions.Add(intervention);
            await _context.SaveChangesAsync();

            return StatusCode(201, new
            {
                message = "Technicien assigné avec succès.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateAssignation,
                intervention.Statut
            });
        }

        [HttpGet("{idIntervention:int}")]
        [Authorize(Roles = "Gestionnaire,Administrateur,Technicien")]
        public async Task<ActionResult<InterventionConsultationDto>> ObtenirIntervention(
            int idIntervention)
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

            // Un technicien ne peut consulter que ses interventions.
            if (User.IsInRole("Technicien"))
            {

                var idUtilisateurClaim = User.FindFirst("sub")?.Value;


                if (!int.TryParse(idUtilisateurClaim, out int idUtilisateur))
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

        [HttpGet("mes-interventions")]
        [Authorize(Roles = "Technicien")]
        public async Task<ActionResult<List<InterventionConsultationDto>>> ObtenirMesInterventions()
        {
            var idUtilisateurClaim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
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
                    Statut = i.Statut
                })
                .ToListAsync();

            return Ok(interventions);
        }


        [HttpPatch("{idIntervention:int}/demarrer")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> DemarrerIntervention(int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var idUtilisateurClaim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
            {
                return Forbid();
            }

            var intervention = await _context.Interventions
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

            if (intervention.Statut != "Assignee")
            {
                return Conflict(new
                {
                    message = "Cette intervention ne peut pas être démarrée."
                });
            }

            intervention.DateDebut = DateTime.UtcNow;
            intervention.Statut = "EnCours";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Intervention démarrée avec succès.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateDebut,
                intervention.Statut
            });
        }


        [HttpPatch("{idIntervention:int}/terminer")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> TerminerIntervention(int idIntervention)
        {
            if (idIntervention <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant d'intervention invalide."
                });
            }

            var idUtilisateurClaim = User.FindFirst("sub")?.Value;

            if (!int.TryParse(idUtilisateurClaim, out int idTechnicien))
            {
                return Forbid();
            }

            var intervention = await _context.Interventions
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

            if (intervention.Statut != "EnCours")
            {
                return Conflict(new
                {
                    message = "Cette intervention ne peut pas être terminée."
                });
            }

            intervention.DateFin = DateTime.UtcNow;
            intervention.Statut = "Terminee";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Intervention terminée avec succès.",
                intervention.IdIntervention,
                intervention.IdDemande,
                intervention.IdTechnicien,
                intervention.DateDebut,
                intervention.DateFin,
                intervention.Statut
            });
        }

    }
}