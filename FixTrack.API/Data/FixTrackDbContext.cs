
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

        public DbSet<Role> Roles => Set<Role>();
        public DbSet<Utilisateur> Utilisateurs => Set<Utilisateur>();
        public DbSet<Immeuble> Immeubles => Set<Immeuble>();
        public DbSet<Logement> Logements => Set<Logement>();
        public DbSet<CategorieProbleme> CategoriesProbleme
            => Set<CategorieProbleme>();
        public DbSet<DemandeMaintenance> DemandesMaintenance
            => Set<DemandeMaintenance>();
        public DbSet<Photo> Photos => Set<Photo>();
        public DbSet<Intervention> Interventions
            => Set<Intervention>();
        public DbSet<RapportIntervention> RapportsIntervention
            => Set<RapportIntervention>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Index unique pour les noms de rôles
            modelBuilder.Entity<Role>()
                .HasIndex(r => r.NomRole)
                .IsUnique();


            modelBuilder.Entity<Utilisateur>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Utilisateurs)
                .HasForeignKey(u => u.IdRole)
                .OnDelete(DeleteBehavior.Restrict);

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

            modelBuilder.Entity<Photo>()
                .HasOne(p => p.Demande)
                .WithMany()
                .HasForeignKey(p => p.IdDemande)
                .OnDelete(DeleteBehavior.Cascade);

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

            modelBuilder.Entity<RapportIntervention>()
                .HasOne(r => r.Intervention)
                .WithOne(i => i.Rapport)
                .HasForeignKey<RapportIntervention>(
                    r => r.IdIntervention)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Utilisateur>()
                .HasIndex(u => u.Courriel)
                .IsUnique();

            modelBuilder.Entity<Logement>()
                .HasIndex(l => new { l.IdImmeuble, l.Numero })
                .IsUnique();
        }
    }
}
