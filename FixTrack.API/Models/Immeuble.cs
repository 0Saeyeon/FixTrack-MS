
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("IMMEUBLE")]
    public class Immeuble
    {
        [Key]
        public int IdImmeuble { get; set; }

        [Required]
        [MaxLength(255)]
        public string Adresse { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Ville { get; set; } = string.Empty;

        public ICollection<Logement> Logements { get; set; }
            = new List<Logement>();
    }
}
