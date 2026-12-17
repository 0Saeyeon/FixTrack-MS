
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class MotDePasseOublieDto
    {
        [Required(ErrorMessage = "Le courriel est obligatoire.")]
        [EmailAddress(ErrorMessage = "Le format du courriel est invalide.")]
        [MaxLength(255, ErrorMessage =
            "Le courriel ne peut pas dépasser 255 caractères.")]
        public string Courriel { get; set; } = string.Empty;
    }
}
