
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ModificationLogementDto
    {
        [Required]
        [MaxLength(20)]
        public string Numero { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int IdImmeuble { get; set; }

        [Range(1, int.MaxValue)]
        public int? IdLocataire { get; set; }
    }
}
