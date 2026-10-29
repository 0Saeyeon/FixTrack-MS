
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("RAPPORT_INTERVENTION")]
    public class RapportIntervention
    {
        [Key]
        public int IdRapport { get; set; }

        [Required]
        public int IdIntervention { get; set; }

        [ForeignKey(nameof(IdIntervention))]
        public Intervention Intervention { get; set; } = null!;

        [Required]
        public string DescriptionTravaux { get; set; } = string.Empty;

        public string? Commentaires { get; set; }

        public DateTime DateRapport { get; set; } = DateTime.UtcNow;
    }
}
