
using FixTrack.API.Data;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using FixTrack.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DemandesMaintenanceController : ControllerBase
    {
        private readonly FixTrackDbContext _context;
        private readonly JournalAuditService _journalAudit;

        public DemandesMaintenanceController(
            FixTrackDbContext context,
            JournalAuditService journalAudit)
        {
            _context = context;
            _journalAudit = journalAudit;
        }

        // ==========================================
        // LISTE DES DEMANDES
        // Administrateur / Gestionnaire
        // ==========================================

        [HttpGet]
        [Authorize(Roles = "Administrateur,Gestionnaire")]
        public async Task<IActionResult> GetDemandes()
        {
            var demandes = await _context.DemandesMaintenance
                .AsNoTracking()
                .Select(d => new
                {
                    d.IdDemande,
                    d.Titre,
                    d.Description,
                    d.DateCreation,
                    d.Statut,
                    d.Priorite,
                    d.IdLocataire,
                    d.IdCategorie
                })
                .ToListAsync();

            return Ok(demandes);
        }

        // ==========================================
        // CRÉER UNE DEMANDE
        // Locataire
        // ==========================================

        [HttpPost]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> CreerDemande(
            [FromBody] CreationDemandeMaintenanceDto dto)
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            var locataireExiste = await _context.Utilisateurs
                .AnyAsync(u => u.IdUtilisateur == idLocataire);

            if (!locataireExiste)
            {
                return Unauthorized(new
                {
                    message = "Utilisateur introuvable."
                });
            }

            var categorieExiste = await _context.CategoriesProbleme
                .AnyAsync(c => c.IdCategorie == dto.IdCategorie);

            if (!categorieExiste)
            {
                return BadRequest(new
                {
                    message = "La catégorie sélectionnée est invalide."
                });
            }

            if (string.IsNullOrWhiteSpace(dto.Titre) ||
                string.IsNullOrWhiteSpace(dto.Description))
            {
                return BadRequest(new
                {
                    message = "Le titre et la description sont obligatoires."
                });
            }

            var demande = new DemandeMaintenance
            {
                Titre = dto.Titre.Trim(),
                Description = dto.Description.Trim(),
                DateCreation = DateTime.UtcNow,
                Statut = "Ouvert",
                Priorite = "Normale",
                IdLocataire = idLocataire,
                IdCategorie = dto.IdCategorie!.Value
            };

            // Une transaction garantit que la demande
            // et son journal sont enregistrés ensemble.
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            _context.DemandesMaintenance.Add(demande);

            // Premier enregistrement pour récupérer
            // l'identifiant généré par SQL Server.
            await _context.SaveChangesAsync();

            _journalAudit.AjouterEvenement(
                action: "CREATION_DEMANDE",
                typeEntite: "DemandeMaintenance",
                idEntite: demande.IdDemande,
                idUtilisateur: idLocataire,
                ancienneValeur: null,
                nouvelleValeur: "Ouvert"
            );

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return StatusCode(201, new
            {
                message = "Demande de maintenance créée avec succès.",
                demande.IdDemande,
                demande.Titre,
                demande.Description,
                demande.DateCreation,
                demande.Statut,
                demande.Priorite,
                demande.IdLocataire,
                demande.IdCategorie
            });
        }

        // ==========================================
        // MES DEMANDES
        // Locataire
        // ==========================================

        [HttpGet("mes-demandes")]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> GetMesDemandes()
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            var demandes = await _context.DemandesMaintenance
                .AsNoTracking()
                .Where(d => d.IdLocataire == idLocataire)
                .OrderByDescending(d => d.DateCreation)
                .Select(d => new
                {
                    d.IdDemande,
                    d.Titre,
                    d.Description,
                    d.DateCreation,
                    d.Statut,
                    d.Priorite,
                    d.IdCategorie
                })
                .ToListAsync();

            return Ok(demandes);
        }

        // ==========================================
        // CONSULTER MA DEMANDE
        // Locataire
        // ==========================================

        [HttpGet("{id:int}")]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> GetMaDemande(int id)
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            var demande = await _context.DemandesMaintenance
                .AsNoTracking()
                .Where(d =>
                    d.IdDemande == id &&
                    d.IdLocataire == idLocataire)
                .Select(d => new
                {
                    d.IdDemande,
                    d.Titre,
                    d.Description,
                    d.DateCreation,
                    d.Statut,
                    d.Priorite,
                    d.IdCategorie
                })
                .FirstOrDefaultAsync();

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            return Ok(demande);
        }

        // ==========================================
        // CONSULTER LE STATUT
        // Locataire
        // ==========================================

        [HttpGet("{id:int}/statut")]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> GetStatutDemande(int id)
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            var demande = await _context.DemandesMaintenance
                .AsNoTracking()
                .Where(d =>
                    d.IdDemande == id &&
                    d.IdLocataire == idLocataire)
                .Select(d => new
                {
                    d.IdDemande,
                    d.Titre,
                    d.Statut,
                    d.Priorite,
                    d.DateCreation
                })
                .FirstOrDefaultAsync();

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            return Ok(demande);
        }

        // ==========================================
        // MODIFIER LE STATUT
        // Gestionnaire / Administrateur
        // ==========================================

        [HttpPatch("{id:int}/statut")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> ModifierStatutDemande(
            int id,
            [FromBody] ModificationStatutDemandeDto dto)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de demande invalide."
                });
            }

            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d => d.IdDemande == id);

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            var statutsAutorises = new[]
            {
                "Ouvert",
                "En cours",
                "Résolu",
                "Fermé"
            };

            if (string.IsNullOrWhiteSpace(dto.Statut) ||
                !statutsAutorises.Contains(dto.Statut))
            {
                return BadRequest(new
                {
                    message = "Statut invalide."
                });
            }

            var intervention = await _context.Interventions
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.IdDemande == id);

            // Préserver les règles métier existantes.
            if (intervention != null)
            {
                if (dto.Statut == "Ouvert")
                {
                    return Conflict(new
                    {
                        message = "Une demande assignée ne peut pas être rouverte directement."
                    });
                }

                if (dto.Statut == "En cours" &&
                    intervention.Statut == "Terminee")
                {
                    return Conflict(new
                    {
                        message = "L'intervention est terminée : la demande ne peut pas repasser en cours."
                    });
                }

                if (dto.Statut == "Résolu" &&
                    intervention.Statut != "Terminee")
                {
                    return Conflict(new
                    {
                        message = "La demande ne peut être résolue qu'après la fin de l'intervention."
                    });
                }

                if (dto.Statut == "Fermé" &&
                    (intervention.Statut != "Terminee" ||
                     demande.Statut != "Résolu"))
                {
                    return Conflict(new
                    {
                        message = "La demande doit être résolue après une intervention terminée avant d'être fermée."
                    });
                }
            }
            else
            {
                if (dto.Statut != "Ouvert")
                {
                    return Conflict(new
                    {
                        message = "Une demande sans intervention doit rester ouverte."
                    });
                }
            }

            // Identifier l'utilisateur responsable.
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(
                idUtilisateurClaim,
                out int idUtilisateur))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            // Conserver l'ancienne valeur avant modification.
            string ancienStatut = demande.Statut;
            string nouveauStatut = dto.Statut.Trim();

            demande.Statut = nouveauStatut;

            // Journaliser uniquement un changement réel.
            if (ancienStatut != nouveauStatut)
            {
                _journalAudit.AjouterEvenement(
                    action: "MODIFICATION_STATUT_DEMANDE",
                    typeEntite: "DemandeMaintenance",
                    idEntite: demande.IdDemande,
                    idUtilisateur: idUtilisateur,
                    ancienneValeur: ancienStatut,
                    nouvelleValeur: nouveauStatut
                );
            }

            // Un seul SaveChangesAsync :
            // modification et audit dans la même transaction.
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Statut de la demande modifié avec succès.",
                demande.IdDemande,
                demande.Titre,
                demande.Statut,
                StatutIntervention = intervention?.Statut
            });
        }

        // ==========================================
        // MODIFIER LA PRIORITÉ
        // Gestionnaire / Administrateur
        // ==========================================

        [HttpPatch("{id:int}/priorite")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> ModifierPrioriteDemande(
            int id,
            [FromBody] ModificationPrioriteDemandeDto dto)
        {
            if (id <= 0)
            {
                return BadRequest(new { message = "Identifiant de demande invalide." });
            }

            var prioritesAutorisees = new[] { "Urgente", "Haute", "Normale", "Basse" };

            if (!prioritesAutorisees.Contains(dto.Priorite))
            {
                return BadRequest(new
                {
                    message = "La priorité doit être Urgente, Haute, Normale ou Basse."
                });
            }

            if (!int.TryParse(User.FindFirstValue("sub"), out int idUtilisateur) ||
                idUtilisateur <= 0)
            {
                return Unauthorized(new { message = "Utilisateur non authentifié." });
            }

            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d => d.IdDemande == id);

            if (demande == null)
            {
                return NotFound(new { message = "Demande introuvable." });
            }

            if (demande.Statut != "Ouvert" && demande.Statut != "En cours")
            {
                return Conflict(new
                {
                    message = "Seules les demandes ouvertes ou en cours peuvent changer de priorité."
                });
            }

            if (demande.Priorite != dto.Priorite)
            {
                string anciennePriorite = demande.Priorite;
                demande.Priorite = dto.Priorite;

                _journalAudit.AjouterEvenement(
                    action: "MODIFICATION_PRIORITE_DEMANDE",
                    typeEntite: "DemandeMaintenance",
                    idEntite: demande.IdDemande,
                    idUtilisateur: idUtilisateur,
                    ancienneValeur: anciennePriorite,
                    nouvelleValeur: demande.Priorite
                );

                // Enregistrer la modification et son audit ensemble.
                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message = "Priorité enregistrée.",
                demande.IdDemande,
                demande.Priorite
            });
        }

        // ==========================================
        // DÉTAILS POUR LE TECHNICIEN
        // Technicien assigné uniquement
        // ==========================================

        [HttpGet("{id:int}/details-technicien")]
        [Authorize(Roles = "Technicien")]
        public async Task<IActionResult> GetDetailsPourTechnicien(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de demande invalide."
                });
            }

            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(
                idUtilisateurClaim,
                out int idTechnicien))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            var demande = await _context.DemandesMaintenance
                .AsNoTracking()
                .Where(d =>
                    d.IdDemande == id &&
                    _context.Interventions.Any(i =>
                        i.IdDemande == d.IdDemande &&
                        i.IdTechnicien == idTechnicien))
                .Select(d => new
                {
                    d.IdDemande,
                    d.Titre,
                    d.Description,
                    d.DateCreation,
                    d.Statut,
                    d.Priorite,
                    d.IdCategorie
                })
                .FirstOrDefaultAsync();

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable ou non assignée."
                });
            }

            return Ok(demande);
        }
    }
}
