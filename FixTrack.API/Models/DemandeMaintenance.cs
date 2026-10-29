
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("DEMANDE_MAINTENANCE")]
    public class DemandeMaintenance
    {
        [Key]
        public int IdDemande { get; set; }

        [Required]
        [MaxLength(150)]
        public string Titre { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime DateCreation { get; set; } = DateTime.UtcNow;

        [Required]
        [MaxLength(30)]
        public string Statut { get; set; } = "Ouvert";

        [Required]
        [MaxLength(30)]
        public string Priorite { get; set; } = "Normale";

        [Required]
        public int IdLocataire { get; set; }

        [ForeignKey(nameof(IdLocataire))]
        public Utilisateur Locataire { get; set; } = null!;

        [Required]
        public int IdCategorie { get; set; }

        [ForeignKey(nameof(IdCategorie))]
        public CategorieProbleme Categorie { get; set; } = null!;
    }
}
