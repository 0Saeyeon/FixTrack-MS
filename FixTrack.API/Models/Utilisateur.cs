
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("UTILISATEUR")]
    public class Utilisateur
    {
        [Key]
        public int IdUtilisateur { get; set; }

        [Required]
        [MaxLength(100)]
        public string Nom { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Prenom { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        public string Courriel { get; set; } = string.Empty;

        [Required]
        public string MotDePasse { get; set; } = string.Empty;

        [Required]
        public int IdRole { get; set; }

        [ForeignKey(nameof(IdRole))]
        public Role Role { get; set; } = null!;

        // Permettra d'invalider les anciens JWT
        // après une réinitialisation du mot de passe.
        public DateTime? DateModificationIdentifiantsUtc { get; set; }

        public int VersionSession { get; set; } = 0;
    }
    
}
