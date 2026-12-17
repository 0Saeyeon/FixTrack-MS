
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class CreationGestionnaireDto
    {
        [Required]
        [StringLength(100, MinimumLength = 1)]
        public string Nom { get; set; } = string.Empty;

        [Required]
        [StringLength(100, MinimumLength = 1)]
        public string Prenom { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(255)]
        public string Courriel { get; set; } = string.Empty;

        [Required]
        [MinLength(12)]
        public string MotDePasse { get; set; } = string.Empty;
    }
}
