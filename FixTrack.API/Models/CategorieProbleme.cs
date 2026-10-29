
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("CATEGORIE_PROBLEME")]
    public class CategorieProbleme
    {
        [Key]
        public int IdCategorie { get; set; }

        [Required]
        [MaxLength(100)]
        public string NomCategorie { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        public ICollection<DemandeMaintenance> Demandes { get; set; }
            = new List<DemandeMaintenance>();
    }
}
