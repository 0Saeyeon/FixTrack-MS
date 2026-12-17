
using FixTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FixTrack.API.Data
{
    public class FixTrackDbContext : DbContext
    {
        public FixTrackDbContext(
            DbContextOptions<FixTrackDbContext> options)
            : base(options)
        {
        }

        // ==========================================
        // TABLES PRINCIPALES
        // ==========================================

        public DbSet<Role> Roles => Set<Role>();

        public DbSet<Utilisateur> Utilisateurs
            => Set<Utilisateur>();

        public DbSet<Immeuble> Immeubles
            => Set<Immeuble>();

        public DbSet<Logement> Logements
            => Set<Logement>();

        public DbSet<CategorieProbleme> CategoriesProbleme
            => Set<CategorieProbleme>();

        public DbSet<DemandeMaintenance> DemandesMaintenance
            => Set<DemandeMaintenance>();

        public DbSet<Photo> Photos
            => Set<Photo>();

        public DbSet<Intervention> Interventions
            => Set<Intervention>();

        public DbSet<RapportIntervention> RapportsIntervention
            => Set<RapportIntervention>();

        // ==========================================
        // RÉINITIALISATION DU MOT DE PASSE
        // ==========================================

        public DbSet<ReinitialisationMotDePasse>
            ReinitialisationsMotDePasse
            => Set<ReinitialisationMotDePasse>();

        // ==========================================
        // JOURNAL D'AUDIT
        // ==========================================

        public DbSet<JournalAudit> JournauxAudit
            => Set<JournalAudit>();

        // ==========================================
        // CONFIGURATION ENTITY FRAMEWORK CORE
        // ==========================================

        protected override void OnModelCreating(
            ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ==========================================
            // RÔLES
            // ==========================================

            modelBuilder.Entity<Role>()
                .HasIndex(r => r.NomRole)
                .IsUnique();

            // ==========================================
            // UTILISATEURS
            // ==========================================

            modelBuilder.Entity<Utilisateur>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Utilisateurs)
                .HasForeignKey(u => u.IdRole)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Utilisateur>()
                .HasIndex(u => u.Courriel)
                .IsUnique();

            // ==========================================
            // LOGEMENTS
            // ==========================================

            modelBuilder.Entity<Logement>()
                .HasOne(l => l.Immeuble)
                .WithMany(i => i.Logements)
                .HasForeignKey(l => l.IdImmeuble)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Logement>()
                .HasOne(l => l.Locataire)
                .WithMany()
                .HasForeignKey(l => l.IdLocataire)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Logement>()
                .HasIndex(l => new
                {
                    l.IdImmeuble,
                    l.Numero
                })
                .IsUnique();

            // ==========================================
            // DEMANDES DE MAINTENANCE
            // ==========================================

            modelBuilder.Entity<DemandeMaintenance>()
                .HasOne(d => d.Locataire)
                .WithMany()
                .HasForeignKey(d => d.IdLocataire)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<DemandeMaintenance>()
                .HasOne(d => d.Categorie)
                .WithMany(c => c.Demandes)
                .HasForeignKey(d => d.IdCategorie)
                .OnDelete(DeleteBehavior.Restrict);

            // ==========================================
            // PHOTOS
            // ==========================================

            modelBuilder.Entity<Photo>()
                .HasOne(p => p.Demande)
                .WithMany()
                .HasForeignKey(p => p.IdDemande)
                .OnDelete(DeleteBehavior.Cascade);

            // ==========================================
            // INTERVENTIONS
            // ==========================================

            modelBuilder.Entity<Intervention>()
                .HasOne(i => i.Demande)
                .WithMany()
                .HasForeignKey(i => i.IdDemande)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Intervention>()
                .HasIndex(i => i.IdDemande)
                .IsUnique();

            modelBuilder.Entity<Intervention>()
                .HasOne(i => i.Technicien)
                .WithMany()
                .HasForeignKey(i => i.IdTechnicien)
                .OnDelete(DeleteBehavior.Restrict);

            // ==========================================
            // RAPPORTS D'INTERVENTION
            // ==========================================

            modelBuilder.Entity<RapportIntervention>()
                .HasOne(r => r.Intervention)
                .WithOne(i => i.Rapport)
                .HasForeignKey<RapportIntervention>(
                    r => r.IdIntervention)
                .OnDelete(DeleteBehavior.Restrict);

            // ==========================================
            // CU-01 : RÉINITIALISATION DU MOT DE PASSE
            // ==========================================

            modelBuilder.Entity<ReinitialisationMotDePasse>()
                .HasOne(r => r.Utilisateur)
                .WithMany()
                .HasForeignKey(r => r.IdUtilisateur)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ReinitialisationMotDePasse>()
                .HasIndex(r => r.JetonHash)
                .IsUnique();

            modelBuilder.Entity<ReinitialisationMotDePasse>()
                .HasIndex(r => r.IdUtilisateur);

            // ==========================================
            // JOURNAL D'AUDIT
            // ==========================================

            // Recherche chronologique des événements
            modelBuilder.Entity<JournalAudit>()
                .HasIndex(j => j.DateAction);

            // Recherche des actions liées à une entité
            modelBuilder.Entity<JournalAudit>()
                .HasIndex(j => new
                {
                    j.TypeEntite,
                    j.IdEntite
                });

            // Recherche des actions par utilisateur
            modelBuilder.Entity<JournalAudit>()
                .HasIndex(j => j.IdUtilisateur);
        }
    }
}
