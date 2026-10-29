
using FixTrack.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using System.Security.Claims;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DemandesMaintenanceController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public DemandesMaintenanceController(
            FixTrackDbContext context)
        {
            _context = context;
        }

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

        [HttpPost]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> CreerDemande(
            [FromBody] CreationDemandeMaintenanceDto dto)
        {
            // Récupérer l'identifiant du Locataire connecté
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            // Vérifier que le Locataire existe
            var locataireExiste = await _context.Utilisateurs
                .AnyAsync(u => u.IdUtilisateur == idLocataire);

            if (!locataireExiste)
            {
                return Unauthorized(new
                {
                    message = "Utilisateur introuvable."
                });
            }

            // Vérifier que la catégorie existe
            var categorieExiste = await _context.CategoriesProbleme
                .AnyAsync(c => c.IdCategorie == dto.IdCategorie);

            if (!categorieExiste)
            {
                return BadRequest(new
                {
                    message = "La catégorie sélectionnée est invalide."
                });
            }

            // Valider les champs textuels
            if (string.IsNullOrWhiteSpace(dto.Titre) ||
                string.IsNullOrWhiteSpace(dto.Description))
            {
                return BadRequest(new
                {
                    message = "Le titre et la description sont obligatoires."
                });
            }

            // Créer la demande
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

            _context.DemandesMaintenance.Add(demande);
            await _context.SaveChangesAsync();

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


        [HttpGet("mes-demandes")]
        [Authorize(Roles = "Locataire")]
        public async Task<IActionResult> GetMesDemandes()
        {
            // Récupérer l'identifiant depuis le JWT
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idLocataire))
            {
                return Unauthorized(new
                {
                    message = "Utilisateur non authentifié."
                });
            }

            // Récupérer uniquement les demandes du Locataire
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
                .Where(d => d.IdDemande == id &&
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
                .Where(d => d.IdDemande == id &&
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


        [HttpPatch("{id:int}/statut")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> ModifierStatutDemande(
            int id,
            [FromBody] ModificationStatutDemandeDto dto)
        {
            // Rechercher la demande
            var demande = await _context.DemandesMaintenance
                .FirstOrDefaultAsync(d => d.IdDemande == id);

            if (demande == null)
            {
                return NotFound(new
                {
                    message = "Demande introuvable."
                });
            }

            // Vérifier les valeurs autorisées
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

            // Mettre à jour uniquement le statut
            demande.Statut = dto.Statut;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Statut modifié avec succès.",
                demande.IdDemande,
                demande.Titre,
                demande.Statut
            });
        }


    }

}
