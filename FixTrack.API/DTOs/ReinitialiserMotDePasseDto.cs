
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ReinitialiserMotDePasseDto
    {
        [Required(ErrorMessage = "Le jeton est obligatoire.")]
        public string Jeton { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le nouveau mot de passe est obligatoire.")]
        [MinLength(12, ErrorMessage =
            "Le mot de passe doit contenir au moins 12 caractères.")]
        public string NouveauMotDePasse { get; set; } = string.Empty;
    }
}
