
using FixTrack.API.Data;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UtilisateursController : ControllerBase
    {
        private readonly FixTrackDbContext _context;
        private readonly IPasswordHasher<Utilisateur> _passwordHasher;

        public UtilisateursController(
            FixTrackDbContext context,
            IPasswordHasher<Utilisateur> passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // =====================================================
        // INSCRIPTION PUBLIQUE - LOCATAIRE
        // POST api/Utilisateurs/inscription
        // =====================================================

        [HttpPost("inscription")]
        [AllowAnonymous]
        public async Task<IActionResult> Inscription(
            [FromBody] InscriptionUtilisateurDto dto)
        {
            var courriel = dto.Courriel.Trim();

            var utilisateurExistant =
                await _context.Utilisateurs.AnyAsync(
                    u => u.Courriel == courriel);

            if (utilisateurExistant)
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            var roleLocataire = await _context.Roles
                .FirstOrDefaultAsync(
                    r => r.NomRole == "Locataire");

            if (roleLocataire == null)
            {
                return StatusCode(500, new
                {
                    message = "Le rôle Locataire est introuvable."
                });
            }

            var utilisateur = new Utilisateur
            {
                Nom = dto.Nom.Trim(),
                Prenom = dto.Prenom.Trim(),
                Courriel = courriel,
                IdRole = roleLocataire.IdRole
            };

            utilisateur.MotDePasse =
                _passwordHasher.HashPassword(
                    utilisateur,
                    dto.MotDePasse);

            _context.Utilisateurs.Add(utilisateur);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (EstViolationUnicite(ex))
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            return StatusCode(201, new
            {
                message = "Utilisateur créé avec succès.",
                utilisateur.IdUtilisateur,
                utilisateur.Nom,
                utilisateur.Prenom,
                utilisateur.Courriel,
                role = roleLocataire.NomRole
            });
        }

        // =====================================================
        // CRÉATION TECHNICIEN - ADMINISTRATEUR
        // POST api/Utilisateurs/techniciens
        // =====================================================

        [HttpPost("techniciens")]
        [Authorize(Roles = "Administrateur")]
        public async Task<IActionResult> CreerTechnicien(
            [FromBody] CreationTechnicienDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Nom) ||
                string.IsNullOrWhiteSpace(dto.Prenom) ||
                string.IsNullOrWhiteSpace(dto.Courriel))
            {
                return BadRequest(new
                {
                    message = "Le nom, le prénom et le courriel sont obligatoires."
                });
            }

            var courriel = dto.Courriel.Trim();

            var utilisateurExistant =
                await _context.Utilisateurs.AnyAsync(
                    u => u.Courriel == courriel);

            if (utilisateurExistant)
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            var roleTechnicien = await _context.Roles
                .AsNoTracking()
                .FirstOrDefaultAsync(
                    r => r.NomRole == "Technicien");

            if (roleTechnicien == null)
            {
                return StatusCode(500, new
                {
                    message = "Le rôle Technicien est introuvable."
                });
            }

            var utilisateur = new Utilisateur
            {
                Nom = dto.Nom.Trim(),
                Prenom = dto.Prenom.Trim(),
                Courriel = courriel,
                IdRole = roleTechnicien.IdRole
            };

            utilisateur.MotDePasse =
                _passwordHasher.HashPassword(
                    utilisateur,
                    dto.MotDePasse);

            _context.Utilisateurs.Add(utilisateur);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (EstViolationUnicite(ex))
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            return StatusCode(201, new
            {
                message = "Technicien créé avec succès.",
                utilisateur.IdUtilisateur,
                utilisateur.Nom,
                utilisateur.Prenom,
                utilisateur.Courriel,
                role = roleTechnicien.NomRole
            });
        }

        // =====================================================
        // LISTE TECHNICIENS - GESTIONNAIRE / ADMIN
        // GET api/Utilisateurs/techniciens
        // =====================================================

        [HttpGet("techniciens")]
        [Authorize(Roles = "Gestionnaire,Administrateur")]
        public async Task<IActionResult> ObtenirTechniciens()
        {
            var techniciens = await _context.Utilisateurs
                .AsNoTracking()
                .Where(u => u.Role.NomRole == "Technicien")
                .OrderBy(u => u.Nom)
                .ThenBy(u => u.Prenom)
                .Select(u => new
                {
                    u.IdUtilisateur,
                    u.Nom,
                    u.Prenom
                })
                .ToListAsync();

            return Ok(techniciens);
        }

        // =====================================================
        // NOUVEAU : LISTE DE TOUS LES UTILISATEURS
        // GET api/Utilisateurs
        // ADMINISTRATEUR UNIQUEMENT
        // =====================================================

        [HttpGet]
        [Authorize(Roles = "Administrateur")]
        public async Task<IActionResult> ObtenirUtilisateurs()
        {
            var utilisateurs = await _context.Utilisateurs
                .AsNoTracking()
                .OrderBy(u => u.Nom)
                .ThenBy(u => u.Prenom)
                .Select(u => new
                {
                    u.IdUtilisateur,
                    u.Nom,
                    u.Prenom,
                    u.Courriel,
                    u.IdRole,
                    role = u.Role.NomRole
                })
                .ToListAsync();

            return Ok(utilisateurs);
        }

        // =====================================================
        // NOUVEAU : CONSULTER UN UTILISATEUR
        // GET api/Utilisateurs/5
        // ADMINISTRATEUR UNIQUEMENT
        // =====================================================

        [HttpGet("{id:int}")]
        [Authorize(Roles = "Administrateur")]
        public async Task<IActionResult> ObtenirUtilisateur(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant utilisateur invalide."
                });
            }

            var utilisateur = await _context.Utilisateurs
                .AsNoTracking()
                .Where(u => u.IdUtilisateur == id)
                .Select(u => new
                {
                    u.IdUtilisateur,
                    u.Nom,
                    u.Prenom,
                    u.Courriel,
                    u.IdRole,
                    role = u.Role.NomRole
                })
                .FirstOrDefaultAsync();

            if (utilisateur == null)
            {
                return NotFound(new
                {
                    message = "Utilisateur introuvable."
                });
            }

            return Ok(utilisateur);
        }

        // =====================================================
        // NOUVEAU : CRÉATION GESTIONNAIRE
        // POST api/Utilisateurs/gestionnaires
        // ADMINISTRATEUR UNIQUEMENT
        // =====================================================

        [HttpPost("gestionnaires")]
        [Authorize(Roles = "Administrateur")]
        public async Task<IActionResult> CreerGestionnaire(
            [FromBody] CreationGestionnaireDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Nom) ||
                string.IsNullOrWhiteSpace(dto.Prenom) ||
                string.IsNullOrWhiteSpace(dto.Courriel) ||
                string.IsNullOrWhiteSpace(dto.MotDePasse))
            {
                return BadRequest(new
                {
                    message = "Tous les champs sont obligatoires."
                });
            }

            var nom = dto.Nom.Trim();
            var prenom = dto.Prenom.Trim();
            var courriel = dto.Courriel.Trim();

            if (dto.MotDePasse.Length < 12)
            {
                return BadRequest(new
                {
                    message = "Le mot de passe doit contenir au moins 12 caractères."
                });
            }

            var utilisateurExistant =
                await _context.Utilisateurs.AnyAsync(
                    u => u.Courriel == courriel);

            if (utilisateurExistant)
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            var roleGestionnaire = await _context.Roles
                .AsNoTracking()
                .FirstOrDefaultAsync(
                    r => r.NomRole == "Gestionnaire");

            if (roleGestionnaire == null)
            {
                return StatusCode(500, new
                {
                    message = "Le rôle Gestionnaire est introuvable."
                });
            }

            var utilisateur = new Utilisateur
            {
                Nom = nom,
                Prenom = prenom,
                Courriel = courriel,
                IdRole = roleGestionnaire.IdRole
            };

            utilisateur.MotDePasse =
                _passwordHasher.HashPassword(
                    utilisateur,
                    dto.MotDePasse);

            _context.Utilisateurs.Add(utilisateur);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (EstViolationUnicite(ex))
            {
                return Conflict(new
                {
                    message = "Ce courriel est déjà utilisé."
                });
            }

            return StatusCode(201, new
            {
                message = "Gestionnaire créé avec succès.",
                utilisateur.IdUtilisateur,
                utilisateur.Nom,
                utilisateur.Prenom,
                utilisateur.Courriel,
                role = roleGestionnaire.NomRole
            });
        }

        // =====================================================
        // VÉRIFICATION INDEX UNIQUE SQL SERVER
        // =====================================================

        private static bool EstViolationUnicite(
            DbUpdateException exception)
        {
            Exception? erreur = exception;

            while (erreur != null)
            {
                if (erreur is SqlException sqlException &&
                    (sqlException.Number == 2601 ||
                     sqlException.Number == 2627))
                {
                    return true;
                }

                erreur = erreur.InnerException;
            }

            return false;
        }
    }
}
