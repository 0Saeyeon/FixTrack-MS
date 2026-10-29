
using FixTrack.API.Data;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FixTrack.API.Services
{
    public class InitialisationAdministrateurService
    {
        private readonly FixTrackDbContext _context;
        private readonly IPasswordHasher<Utilisateur> _passwordHasher;

        public InitialisationAdministrateurService(
            FixTrackDbContext context,
            IPasswordHasher<Utilisateur> passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        public async Task InitialiserAsync(
            string nom,
            string prenom,
            string courriel,
            string motDePasse)
        {
            courriel = courriel.Trim();

            if (string.IsNullOrWhiteSpace(nom) ||
                string.IsNullOrWhiteSpace(prenom) ||
                string.IsNullOrWhiteSpace(courriel) ||
                string.IsNullOrWhiteSpace(motDePasse))
            {
                throw new ArgumentException(
                    "Les informations administrateur sont obligatoires.");
            }

            if (motDePasse.Length < 12)
            {
                throw new ArgumentException(
                    "Le mot de passe doit contenir au moins 12 caractères.");
            }

            var role = await _context.Roles
                .FirstOrDefaultAsync(
                    r => r.NomRole == "Administrateur");

            if (role == null)
            {
                throw new InvalidOperationException(
                    "Le rôle Administrateur est introuvable.");
            }

            var administrateurExiste = await _context.Utilisateurs
                .AnyAsync(u => u.IdRole == role.IdRole);

            if (administrateurExiste)
            {
                throw new InvalidOperationException(
                    "Un compte Administrateur existe déjà.");
            }

            var courrielExiste = await _context.Utilisateurs
                .AnyAsync(u => u.Courriel == courriel);

            if (courrielExiste)
            {
                throw new InvalidOperationException(
                    "Ce courriel est déjà utilisé.");
            }

            var administrateur = new Utilisateur
            {
                Nom = nom.Trim(),
                Prenom = prenom.Trim(),
                Courriel = courriel,
                IdRole = role.IdRole
            };

            administrateur.MotDePasse =
                _passwordHasher.HashPassword(
                    administrateur,
                    motDePasse);

            _context.Utilisateurs.Add(administrateur);
            await _context.SaveChangesAsync();
        }
    }
}

