
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using FixTrack.API.Data;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using FixTrack.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly FixTrackDbContext _context;
        private readonly IPasswordHasher<Utilisateur> _passwordHasher;
        private readonly IConfiguration _configuration;
        private readonly JetonReinitialisationService _jetonService;
        private readonly EmailService _emailService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(
            FixTrackDbContext context,
            IPasswordHasher<Utilisateur> passwordHasher,
            IConfiguration configuration,
            JetonReinitialisationService jetonService,
            EmailService emailService,
            ILogger<AuthController> logger)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
            _jetonService = jetonService;
            _emailService = emailService;
            _logger = logger;
        }

        [HttpPost("connexion")]
        [AllowAnonymous]
        public async Task<IActionResult> Connexion(
            [FromBody] ConnexionUtilisateurDto dto)
        {
            var utilisateur = await _context.Utilisateurs
                .Include(u => u.Role)
                .FirstOrDefaultAsync(
                    u => u.Courriel == dto.Courriel);

            if (utilisateur == null)
            {
                return Unauthorized(new
                {
                    message = "Courriel ou mot de passe invalide."
                });
            }

            var resultat = _passwordHasher.VerifyHashedPassword(
                utilisateur,
                utilisateur.MotDePasse,
                dto.MotDePasse);

            if (resultat == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Courriel ou mot de passe invalide."
                });
            }

            var jwtKey = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException(
                    "La clé JWT est manquante.");

            var jwtIssuer = _configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException(
                    "L'émetteur JWT est manquant.");

            var jwtAudience = _configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException(
                    "L'audience JWT est manquante.");

            var keyBytes = Convert.FromBase64String(jwtKey);

            var claims = new[]
            {
                new Claim(
                    JwtRegisteredClaimNames.Sub,
                    utilisateur.IdUtilisateur.ToString()),

                new Claim(
                    JwtRegisteredClaimNames.Email,
                    utilisateur.Courriel),

                new Claim(
                    "role",
                    utilisateur.Role.NomRole),

                // Version de session associée au JWT.
                new Claim(
                    "version_session",
                    utilisateur.VersionSession.ToString()),

                new Claim(
                    JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString())
            };

            var cle = new SymmetricSecurityKey(keyBytes);

            var identifiants = new SigningCredentials(
                cle,
                SecurityAlgorithms.HmacSha256);

            var expiration = DateTime.UtcNow.AddHours(2);

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: expiration,
                signingCredentials: identifiants);

            var tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                message = "Connexion réussie.",
                token = tokenString,
                expirationUtc = expiration,
                utilisateur = new
                {
                    utilisateur.IdUtilisateur,
                    utilisateur.Nom,
                    utilisateur.Prenom,
                    utilisateur.Courriel,
                    utilisateur.IdRole,
                    role = utilisateur.Role.NomRole
                }
            });
        }

        [HttpPost("mot-de-passe-oublie")]
        [AllowAnonymous]
        [EnableRateLimiting("MotDePasseOublie")]
        public async Task<IActionResult> MotDePasseOublie(
            [FromBody] MotDePasseOublieDto dto)
        {
            const string messageGenerique =
                "Si un compte correspond à cette adresse, " +
                "un courriel de réinitialisation sera envoyé.";

            var courriel = dto.Courriel.Trim();

            var utilisateur = await _context.Utilisateurs
                .FirstOrDefaultAsync(
                    u => u.Courriel == courriel);

            if (utilisateur == null)
            {
                return Ok(new
                {
                    message = messageGenerique
                });
            }

            var maintenant = DateTime.UtcNow;

            var derniereDemande = await _context
                .Set<ReinitialisationMotDePasse>()
                .Where(r =>
                    r.IdUtilisateur == utilisateur.IdUtilisateur)
                .OrderByDescending(r => r.IdReinitialisation)
                .FirstOrDefaultAsync();

            if (derniereDemande != null &&
                derniereDemande.DateExpirationUtc >
                    maintenant.AddMinutes(14))
            {
                return Ok(new
                {
                    message = messageGenerique
                });
            }

            var jeton = _jetonService.GenererJeton();

            var reinitialisation =
                new ReinitialisationMotDePasse
                {
                    IdUtilisateur = utilisateur.IdUtilisateur,
                    JetonHash = _jetonService.CalculerHash(jeton),
                    DateExpirationUtc =
                        _jetonService.CalculerExpiration()
                };

            _context.Set<ReinitialisationMotDePasse>()
                .Add(reinitialisation);

            await _context.SaveChangesAsync();

            var frontendUrl =
                _configuration["Frontend:BaseUrl"]
                ?? throw new InvalidOperationException(
                    "L'adresse du frontend est manquante.");

            var lien = frontendUrl.TrimEnd('/') +
                "/reinitialiser-mot-de-passe?jeton=" +
                Uri.EscapeDataString(jeton);

            var contenu =
                "Bonjour,\n\n" +
                "Une demande de réinitialisation du mot de passe " +
                "a été effectuée pour votre compte FixTrack M&S.\n\n" +
                "Pour choisir un nouveau mot de passe, " +
                "utilisez le lien suivant :\n" +
                lien + "\n\n" +
                "Ce lien expire dans 15 minutes " +
                "et ne peut être utilisé qu'une seule fois.\n\n" +
                "Si vous n'êtes pas à l'origine de cette demande, " +
                "ignorez ce courriel.\n\n" +
                "L'équipe FixTrack M&S";

            try
            {
                await _emailService.EnvoyerEmailAsync(
                    utilisateur.Courriel,
                    "FixTrack M&S - Réinitialisation du mot de passe",
                    contenu);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Échec de l'envoi du courriel de réinitialisation.");

                return Ok(new
                {
                    message = messageGenerique
                });
            }

            return Ok(new
            {
                message = messageGenerique
            });
        }

        [HttpPost("reinitialiser-mot-de-passe")]
        [AllowAnonymous]
        [EnableRateLimiting("MotDePasseOublie")]
        public async Task<IActionResult> ReinitialiserMotDePasse(
            [FromBody] ReinitialiserMotDePasseDto dto)
        {
            const string messageInvalide =
                "Le lien de réinitialisation est invalide ou expiré.";

            if (dto.Jeton.Length != 64 ||
                !System.Text.RegularExpressions.Regex.IsMatch(
                    dto.Jeton,
                    @"\A[0-9a-fA-F]{64}\z"))
            {
                return BadRequest(new
                {
                    message = messageInvalide
                });
            }

            var jetonHash =
                _jetonService.CalculerHash(dto.Jeton);

            var maintenant = DateTime.UtcNow;

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    System.Data.IsolationLevel.Serializable);

            var reinitialisation = await _context
                .Set<ReinitialisationMotDePasse>()
                .Include(r => r.Utilisateur)
                .FirstOrDefaultAsync(r =>
                    r.JetonHash == jetonHash &&
                    r.DateUtilisationUtc == null &&
                    r.DateExpirationUtc > maintenant);

            if (reinitialisation == null)
            {
                return BadRequest(new
                {
                    message = messageInvalide
                });
            }

            var utilisateur = reinitialisation.Utilisateur;

            // Hacher le nouveau mot de passe.
            utilisateur.MotDePasse =
                _passwordHasher.HashPassword(
                    utilisateur,
                    dto.NouveauMotDePasse);

            // Enregistrer la date de modification.
            utilisateur.DateModificationIdentifiantsUtc =
                DateTime.UtcNow;

            // Incrémenter la version de session.
            // Les JWT contenant l'ancienne version
            // seront refusés après activation du contrôle.
            utilisateur.VersionSession++;

            // Empêcher la réutilisation du jeton.
            reinitialisation.DateUtilisationUtc = maintenant;

            // Invalider les autres jetons actifs.
            var autresJetons = await _context
                .Set<ReinitialisationMotDePasse>()
                .Where(r =>
                    r.IdUtilisateur == utilisateur.IdUtilisateur &&
                    r.IdReinitialisation !=
                        reinitialisation.IdReinitialisation &&
                    r.DateUtilisationUtc == null)
                .ToListAsync();

            foreach (var autreJeton in autresJetons)
            {
                autreJeton.DateUtilisationUtc = maintenant;
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                message =
                    "Votre mot de passe a été réinitialisé avec succès."
            });
        }
    }
}
