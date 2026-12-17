
using FixTrack.API.Data;
using FixTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FixTrack.API.Services
{
    public class JournalAuditService
    {
        private readonly FixTrackDbContext _context;

        public JournalAuditService(FixTrackDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // Préparer une entrée du journal d'audit
        // ==========================================
        public void AjouterEvenement(
            string action,
            string typeEntite,
            int? idEntite,
            int? idUtilisateur,
            string? ancienneValeur = null,
            string? nouvelleValeur = null)
        {
            var evenement = new JournalAudit
            {
                Action = action,
                TypeEntite = typeEntite,
                IdEntite = idEntite,
                IdUtilisateur = idUtilisateur,
                AncienneValeur = ancienneValeur,
                NouvelleValeur = nouvelleValeur,
                DateAction = DateTime.UtcNow
            };

            _context.JournauxAudit.Add(evenement);
        }

        // ==========================================
        // Consulter l'historique d'une entité
        // ==========================================
        public async Task<List<JournalAudit>> ObtenirHistoriqueAsync(
            string typeEntite,
            int idEntite)
        {
            return await _context.JournauxAudit
                .AsNoTracking()
                .Where(j =>
                    j.TypeEntite == typeEntite &&
                    j.IdEntite == idEntite)
                .OrderByDescending(j => j.DateAction)
                .ToListAsync();
        }
    }
}
