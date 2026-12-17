
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("REINITIALISATION_MOT_DE_PASSE")]
    public class ReinitialisationMotDePasse
    {
        [Key]
        public int IdReinitialisation { get; set; }

        [Required]
        public int IdUtilisateur { get; set; }

        [ForeignKey(nameof(IdUtilisateur))]
        public Utilisateur Utilisateur { get; set; } = null!;

        [Required]
        [MaxLength(64)]
        public string JetonHash { get; set; } = string.Empty;

        [Required]
        public DateTime DateExpirationUtc { get; set; }

        public DateTime? DateUtilisationUtc { get; set; }
    }
}
