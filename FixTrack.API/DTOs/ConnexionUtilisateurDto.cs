
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ConnexionUtilisateurDto
    {
        [Required(ErrorMessage = "Le courriel est obligatoire.")]
        [EmailAddress(ErrorMessage = "Le format du courriel est invalide.")]
        public string Courriel { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le mot de passe est obligatoire.")]
        public string MotDePasse { get; set; } = string.Empty;
    }
}
