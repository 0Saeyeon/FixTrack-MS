
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("LOGEMENT")]
    public class Logement
    {
        [Key]
        public int IdLogement { get; set; }

        [Required]
        [MaxLength(20)]
        public string Numero { get; set; } = string.Empty;

        [Required]
        public int IdImmeuble { get; set; }

        [ForeignKey(nameof(IdImmeuble))]
        public Immeuble Immeuble { get; set; } = null!;

        public int? IdLocataire { get; set; }

        [ForeignKey(nameof(IdLocataire))]
        public Utilisateur? Locataire { get; set; }
    }
}
