
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ModificationImmeubleDto
    {
        [Required(ErrorMessage = "L'adresse est obligatoire.")]
        [MaxLength(255)]
        public string Adresse { get; set; } = string.Empty;

        [Required(ErrorMessage = "La ville est obligatoire.")]
        [MaxLength(100)]
        public string Ville { get; set; } = string.Empty;
    }
}
