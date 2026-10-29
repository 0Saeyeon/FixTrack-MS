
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
                when (ex.InnerException is SqlException sqlEx
                      && (sqlEx.Number == 2601 || sqlEx.Number == 2627))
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
    }
}
