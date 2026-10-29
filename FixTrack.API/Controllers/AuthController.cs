
using FixTrack.API.Data;
using FixTrack.API.DTOs;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly FixTrackDbContext _context;
        private readonly IPasswordHasher<Utilisateur> _passwordHasher;
        private readonly IConfiguration _configuration;

        public AuthController(
            FixTrackDbContext context,
            IPasswordHasher<Utilisateur> passwordHasher,
            IConfiguration configuration)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        [HttpPost("connexion")]
        [AllowAnonymous]
        public async Task<IActionResult> Connexion(
            [FromBody] ConnexionUtilisateurDto dto)
        {
            var courriel = dto.Courriel.Trim();

            var utilisateur = await _context.Utilisateurs
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Courriel == courriel);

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

            var issuer = _configuration["Jwt:Issuer"]!;
            var audience = _configuration["Jwt:Audience"]!;
            var key = Convert.FromBase64String(
                _configuration["Jwt:Key"]!);

            var expirationMinutes = int.Parse(
                _configuration["Jwt:ExpirationMinutes"]!);

            var claims = new List<Claim>
            {
                new Claim(
                    JwtRegisteredClaimNames.Sub,
                    utilisateur.IdUtilisateur.ToString()),

                new Claim(
                    JwtRegisteredClaimNames.Email,
                    utilisateur.Courriel),

                new Claim(
                    "role",
                    utilisateur.Role.NomRole)
            };

            var signingKey = new SymmetricSecurityKey(key);

            var credentials = new SigningCredentials(
                signingKey,
                SecurityAlgorithms.HmacSha256);

            var expiration = DateTime.UtcNow.AddMinutes(
                expirationMinutes);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiration,
                signingCredentials: credentials);

            var jwt = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                message = "Connexion réussie.",
                token = jwt,
                expirationUtc = expiration,
                utilisateur = new
                {
                    utilisateur.IdUtilisateur,
                    utilisateur.Nom,
                    utilisateur.Prenom,
                    utilisateur.Courriel,
                    role = utilisateur.Role.NomRole
                }
            });
        }
    }
}
