
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class InitialisationAdministrateurDto
    {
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
        [MinLength(12)]
        public string MotDePasse { get; set; } = string.Empty;
    }
}
